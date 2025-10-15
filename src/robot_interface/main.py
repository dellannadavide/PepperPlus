import logging
import time
import qi
import threading

import zmq

from robot_interface.endpoints.main_receiver import MainReceiver
from robot_interface.endpoints.video_sender import VideoSender
from robot_interface.state import state


def main_loop(context):
    """
    Run the main loop, handling all incoming requests like pings, negotiation, actuation, etc.

    :param context: The ZeroMQ context to use.
    :type context: zmq.Context
    """
    # When creating sockets, remember to add them to the `sockets` list of the state to ensure they're deinitialized
    main_receiver = MainReceiver(context)
    state.sockets.append(main_receiver)

    video_sender = VideoSender(context)
    state.sockets.append(video_sender)

    # ip address of robot
    robot_ip = "10.211.55.3"
    # port of robot
    port = 54321
    start_video_rcv(robot_ip, port, video_sender)

    # Sockets that can run on the main thread. These sockets' endpoints should not block for long (say 50 ms at most).
    receivers = [main_receiver]

    poller = zmq.Poller()
    for receiver in receivers:
        poller.register(receiver.socket, zmq.POLLIN)

    while True:
        if state.exit_event.is_set(): break
        socks = dict(poller.poll(100))

        for receiver in receivers:
            if receiver.socket not in socks: continue

            start_time = time.time()

            message = receiver.socket.recv_json()
            response = receiver.handle_message(message)
            receiver.socket.send_json(response)

            time_spent_ms = (time.time() - start_time) * 1000
            if time_spent_ms > 50:
                logging.warn("Endpoint \"%s\" took too long (%.2f ms) on the main thread.", receiver.name, time_spent_ms)

def start_video_rcv(robot_ip, port, socket):
    """
    Prepares arguments for retrieving video images from Pepper and starts video loop on a separate thread.

    :param robot_ip: The ip address of the robot to connect with.
    :type robot_ip: String
    
    :param port: The port of the robot.
    :type port: int

    :param socket: The ZMQ socket to send the video images over.
    :type: VideoSender
    """
    socket.socket.setsockopt(zmq.CONFLATE,1)
    
    app = qi.Application(["cam", "--qi-url", "tcp://{}:{}".format(robot_ip, port)])
    app.start()
    session = app.session

    video = session.service("ALVideoDevice")

    camera_index = 0
    kQVGA = 2
    kRGB = 11
    FPS = 15
    vid_stream_name = video.subscribeCamera("Pepper Video", camera_index, kQVGA, kRGB, FPS)
    thread = threading.Thread(target=video_rcv_loop, args=(video, vid_stream_name, socket))
    thread.start()

def video_rcv_loop(vid_service, vid_stream_name, socket):
    """
    The main loop of retrieving video images from the robot.

    :param vid_stream: The name of a camera subscription on the video service object vid_service
    :type vid_stream: String

    :param vid_service: The video service object that the active Qi session is connected to. 
    :type vid_service: Object (Qi service object)

    :param socket: The ZMQ socket to send the video images over.
    :type: VideoSender
    """
    while not state.exit_event.is_set():
        try:
            img = vid_service.getImageRemote(vid_stream_name)
            #Possibly limit images sent if queuing issues arise
            socket.socket.send(img[6])
        except:
            logging.warn("Failed to retrieve video image from robot.")

def main():
    context = zmq.Context()

    state.initialize()

    try:
        main_loop(context)
    except KeyboardInterrupt:
        print("User interrupted.")
    finally:
        state.deinitialize()
        context.term()


if __name__ == "__main__":
    main()

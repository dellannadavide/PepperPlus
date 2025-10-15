import zmq

from robot_interface.endpoints.socket_base import SocketBase

class VideoSender(SocketBase):
    def __init__(self, zmq_context, port=5556):
        super(VideoSender, self).__init__("video")
        self.create_socket(zmq_context, zmq.PUB, port)
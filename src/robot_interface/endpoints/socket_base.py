from abc import ABCMeta

import zmq

from robot_interface.utils import zmq_socket_type_int_to_str, zmq_socket_type_complement


class SocketBase(object):
    __metaclass__ = ABCMeta

    name = None
    socket = None

    def __init__(self, name, data_type):
        """
        :param name: The name of the endpoint.
        :type name: str

        :param data_type: The data type of the endpoint, e.g. "json", "binary", "text", etc.
        :type data_type: str
        """
        self.name = name
        self.data_type = data_type
        self.port = None  # Set later by `create_socket`
        self.socket = None  # Set later by `create_socket`
        self.bound = None  # Set later by `create_socket`

    def create_socket(self, zmq_context, socket_type, port, options=[], bind=True):
        """
        Create a ZeroMQ socket.

        :param zmq_context: The ZeroMQ context to use.
        :type zmq_context: zmq.Context

        :param socket_type: The type of socket to create. Use zmq constants, e.g. zmq.SUB or zmq.REP.
        :type socket_type: int

        :param port: The port to use.
        :type port: int

        :param options: A list of options to be set on the socket. The list contains tuples where the first element contains the option
        and the second the value, for example (zmq.CONFLATE, 1).
        :type options: list[tuple[int, int]]

        :param bind: Whether to bind the socket or connect to it.
        :type bind: bool
        """
        self.port = port
        self.socket = zmq_context.socket(socket_type)

        for option, arg in options:
            self.socket.setsockopt(option,arg)

        self.bound = bind
        if bind:
            self.socket.bind("tcp://*:{}".format(port))
        else:
            self.socket.connect("tcp://localhost:{}".format(port))

    def close(self):
        """Close the ZeroMQ socket."""
        if not self.socket: return
        self.socket.close()
        self.socket = None

    def endpoint_description(self):
        """
        Description of the endpoint. Used for negotiation.

        :return: A dictionary with the following keys: name, port, pattern, data_type. See https://utrechtuniversity.youtrack.cloud/articles/N25B-A-14/RI-CB-Communication#negotiation
        :rtype: dict
        """
        return {
            "name": self.name,
            "port": self.port,
            "pattern": zmq_socket_type_int_to_str[zmq_socket_type_complement[self.socket.getsockopt(zmq.TYPE)]],
            "data_type": self.data_type,
            "bind": not self.bound
        }

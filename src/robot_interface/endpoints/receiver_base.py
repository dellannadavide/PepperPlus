from abc import ABCMeta, abstractmethod

from robot_interface.endpoints.endpoint_base import EndpointBase


class ReceiverBase(EndpointBase, object):
    """Associated with a ZeroMQ socket."""
    __metaclass__ = ABCMeta

    @abstractmethod
    def handle_message(self, message):
        """
        Handle a message with the receiver.

        :param message: The message to handle.
        :type message: dict

        :return: A response message.
        :rtype: dict
        """
        return {"endpoint": "error", "data": "The requested receiver is not implemented."}

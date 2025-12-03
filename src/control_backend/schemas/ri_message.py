from enum import Enum
from typing import Any

from pydantic import BaseModel


class RIEndpoint(str, Enum):
    """
    Enumeration of valid endpoints for the Robot Interface (RI).
    """

    SPEECH = "actuate/speech"
    GESTURE_SINGLE = "actuate/gesture/single"
    GESTURE_TAG = "actuate/gesture/tag"
    PING = "ping"
    NEGOTIATE_PORTS = "negotiate/ports"


class RIMessage(BaseModel):
    """
    Base schema for messages sent to the Robot Interface.

    :ivar endpoint: The target endpoint/action on the RI.
    :ivar data: The payload associated with the action.
    """

    endpoint: RIEndpoint
    data: Any


class SpeechCommand(RIMessage):
    """
    A specific command to make the robot speak.

    :ivar endpoint: Fixed to ``RIEndpoint.SPEECH``.
    :ivar data: The text string to be spoken.
    """

    endpoint: RIEndpoint = RIEndpoint(RIEndpoint.SPEECH)
    data: str


class GestureCommand(RIMessage):
    """
    A specific command to make the robot do a gesture.

    :ivar endpoint: Should be ``RIEndpoint.GESTURE_SINGLE`` or ``RIEndpoint.GESTURE_TAG``.
    :ivar data: The id of the gesture to be executed.
    """

    endpoint: RIEndpoint = RIEndpoint(RIEndpoint.GESTURE_TAG) or RIEndpoint(RIEndpoint.GESTURE_TAG)
    data: str

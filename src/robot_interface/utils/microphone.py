from __future__ import unicode_literals  # So that `print` can print the Unicode strings in names
import logging

logger = logging.getLogger(__name__)


def get_microphones(audio):
    """
    Get audio devices which have input channels.

    :param audio: An instance of PyAudio to use.
    :type audio: pyaudio.PyAudio

    :return: An interator of PaAudio dicts containing information about the microphone devices.
    :rtype: Iterator[dict]
    """
    for i in range(audio.get_device_count()):
        device = audio.get_device_info_by_index(i)
        if device["maxInputChannels"] > 0:
            yield device


def choose_mic_interactive(audio):
    """
    Choose a microphone to use, interactively in the CLI.

    :param audio: An instance of PyAudio to use.
    :type audio: pyaudio.PyAudio

    :return: A dictionary from PyAudio containing information about the microphone to use, or None
    if there is no microphone.
    :rtype: dict | None
    """
    microphones = list(get_microphones(audio))
    if len(microphones) == 0: return None

    print("Found {} microphones:".format(len(microphones)))
    for i, mic in enumerate(microphones):
        print("- {}: {}".format(i, mic["name"]))

    chosen_microphone = None
    while chosen_microphone is None:
        chosen = raw_input("Which device would you like to use?\n> ")
        try:
            chosen = int(chosen)
            if chosen < 0 or chosen >= len(microphones): raise ValueError()
            chosen_microphone = microphones[chosen]
        except ValueError:
            print("Please enter a number between 0 and {}".format(len(microphones)-1))

    logger.info("Chose microphone \"{}\"".format(chosen_microphone["name"]))
    return chosen_microphone


def choose_mic_default(audio):
    """
    Get the system's default microphone to use.

    :param audio: An instance of PyAudio to use.
    :type audio: pyaudio.PyAudio

    :return: A dictionary from PyAudio containing information about the microphone to use, or None
    if there is no microphone.
    :rtype: dict | None
    """
    try:
        return audio.get_default_input_device_info()
    except IOError:
        return None

import asyncio

import numpy as np
import zmq
import zmq.asyncio as azmq

from control_backend.agents import BaseAgent
from control_backend.core.agent_system import InternalMessage
from control_backend.core.config import settings

from .speech_recognizer import SpeechRecognizer


class TranscriptionAgent(BaseAgent):
    """
    An agent which listens to audio fragments with voice, transcribes them, and sends the
    transcription to other agents.
    """

    def __init__(self, audio_in_address: str):
        super().__init__(settings.agent_settings.transcription_name)

        self.audio_in_address = audio_in_address
        self.audio_in_socket: azmq.Socket | None = None
        self.speech_recognizer = None
        self._concurrency = None

    async def setup(self):
        self.logger.info("Setting up %s", self.name)

        self._connect_audio_in_socket()

        # Initialize recognizer and semaphore
        max_concurrent_tasks = settings.behaviour_settings.transcription_max_concurrent_tasks
        self._concurrency = asyncio.Semaphore(max_concurrent_tasks)
        self.speech_recognizer = SpeechRecognizer.best_type()
        self.speech_recognizer.load_model()  # Warmup

        # Start background loop
        await self.add_background_task(self._transcribing_loop())

        self.logger.info("Finished setting up %s", self.name)

    async def stop(self):
        assert self.audio_in_socket is not None
        self.audio_in_socket.close()
        self.audio_in_socket = None
        return await super().stop()

    def _connect_audio_in_socket(self):
        self.audio_in_socket = azmq.Context.instance().socket(zmq.SUB)
        self.audio_in_socket.setsockopt_string(zmq.SUBSCRIBE, "")
        self.audio_in_socket.connect(self.audio_in_address)

    async def _transcribe(self, audio: np.ndarray) -> str:
        assert self._concurrency is not None and self.speech_recognizer is not None
        async with self._concurrency:
            return await asyncio.to_thread(self.speech_recognizer.recognize_speech, audio)

    async def _share_transcription(self, transcription: str):
        """Share a transcription to the other agents that depend on it."""
        receiver_names = [
            settings.agent_settings.text_belief_extractor_name,
        ]

        for receiver_name in receiver_names:
            message = InternalMessage(
                to=receiver_name,
                sender=self.name,
                body=transcription,
            )
            await self.send(message)

    async def _transcribing_loop(self) -> None:
        while self._running:
            try:
                assert self.audio_in_socket is not None
                audio_data = await self.audio_in_socket.recv()
                audio = np.frombuffer(audio_data, dtype=np.float32)
                speech = await self._transcribe(audio)
                if not speech:
                    self.logger.info("Nothing transcribed.")
                    continue

                self.logger.info("Transcribed speech: %s", speech)
                await self._share_transcription(speech)
            except Exception as e:
                self.logger.error(f"Error in transcription loop: {e}")

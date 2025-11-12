import json
from unittest.mock import AsyncMock, MagicMock

import pytest

from control_backend.agents.bdi_agents.bdi_belief_collector_agent.behaviours.continuous_collect import (  # noqa: E501
    ContinuousBeliefCollector,
)


def create_mock_message(sender_node: str, body: str) -> MagicMock:
    """Helper function to create a configured mock message."""
    msg = MagicMock()
    msg.sender.node = sender_node  # MagicMock automatically creates nested mocks
    msg.body = body
    return msg


@pytest.fixture
def mock_agent(mocker):
    """Fixture to create a mock Agent."""
    agent = MagicMock()
    agent.jid = "bdi_belief_collector_agent@test"
    return agent


@pytest.fixture
def continuous_collector(mock_agent, mocker):
    """Fixture to create an instance of ContinuousBeliefCollector with a mocked agent."""
    # Patch asyncio.sleep to prevent tests from actually waiting
    mocker.patch("asyncio.sleep", return_value=None)

    collector = ContinuousBeliefCollector()
    collector.agent = mock_agent
    # Mock the receive method, we will control its return value in each test
    collector.receive = AsyncMock()
    return collector


@pytest.mark.asyncio
async def test_run_message_received(continuous_collector, mocker):
    """
    Test that when a message is received, _process_message is called with that message.
    """
    # Arrange
    mock_msg = MagicMock()
    continuous_collector.receive.return_value = mock_msg
    mocker.patch.object(continuous_collector, "_process_message")

    # Act
    await continuous_collector.run()

    # Assert
    continuous_collector._process_message.assert_awaited_once_with(mock_msg)


@pytest.mark.asyncio
async def test_routes_to_handle_belief_text_by_type(continuous_collector, mocker):
    msg = create_mock_message(
        "anyone",
        json.dumps({"type": "belief_extraction_text", "beliefs": {"user_said": [["hi"]]}}),
    )
    spy = mocker.patch.object(continuous_collector, "_handle_belief_text", new=AsyncMock())
    await continuous_collector._process_message(msg)
    spy.assert_awaited_once()


@pytest.mark.asyncio
async def test_routes_to_handle_belief_text_by_sender(continuous_collector, mocker):
    msg = create_mock_message(
        "bel_text_agent_mock", json.dumps({"beliefs": {"user_said": [["hi"]]}})
    )
    spy = mocker.patch.object(continuous_collector, "_handle_belief_text", new=AsyncMock())
    await continuous_collector._process_message(msg)
    spy.assert_awaited_once()


@pytest.mark.asyncio
async def test_routes_to_handle_emo_text(continuous_collector, mocker):
    msg = create_mock_message("anyone", json.dumps({"type": "emotion_extraction_text"}))
    spy = mocker.patch.object(continuous_collector, "_handle_emo_text", new=AsyncMock())
    await continuous_collector._process_message(msg)
    spy.assert_awaited_once()


@pytest.mark.asyncio
async def test_belief_text_happy_path_sends(continuous_collector, mocker):
    payload = {"type": "belief_extraction_text", "beliefs": {"user_said": ["hello test", "No"]}}
    continuous_collector.send = AsyncMock()
    await continuous_collector._handle_belief_text(payload, "bel_text_agent_mock")

    # make sure we attempted a send
    continuous_collector.send.assert_awaited_once()


@pytest.mark.asyncio
async def test_belief_text_coerces_non_strings(continuous_collector, mocker):
    payload = {"type": "belief_extraction_text", "beliefs": {"user_said": [["hi", 123]]}}
    continuous_collector.send = AsyncMock()
    await continuous_collector._handle_belief_text(payload, "origin")
    continuous_collector.send.assert_awaited_once()

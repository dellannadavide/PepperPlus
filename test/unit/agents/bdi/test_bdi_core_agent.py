import json
from unittest.mock import AsyncMock, MagicMock, mock_open, patch

import agentspeak
import pytest

from control_backend.agents.bdi.bdi_core_agent.bdi_core_agent import BDICoreAgent
from control_backend.core.agent_system import InternalMessage
from control_backend.core.config import settings
from control_backend.schemas.belief_message import Belief, BeliefMessage


@pytest.fixture
def mock_agentspeak_env():
    with patch("agentspeak.runtime.Environment") as mock_env:
        yield mock_env


@pytest.fixture
def agent():
    agent = BDICoreAgent("bdi_agent", "dummy.asl")
    agent.send = AsyncMock()
    agent.bdi_agent = MagicMock()
    return agent


@pytest.mark.asyncio
async def test_setup_loads_asl(mock_agentspeak_env, agent):
    # Mock file opening
    with patch("builtins.open", mock_open(read_data="+initial_goal.")):
        await agent.setup()

        # Check if environment tried to build agent
        mock_agentspeak_env.return_value.build_agent.assert_called()


@pytest.mark.asyncio
async def test_setup_no_asl(mock_agentspeak_env, agent):
    with patch("builtins.open", side_effect=FileNotFoundError):
        await agent.setup()

        mock_agentspeak_env.return_value.build_agent.assert_not_called()


@pytest.mark.asyncio
async def test_handle_belief_collector_message(agent, mock_settings):
    """Test that incoming beliefs are added to the BDI agent"""
    beliefs = [Belief(name="user_said", arguments=["Hello"])]
    msg = InternalMessage(
        to="bdi_agent",
        sender=mock_settings.agent_settings.bdi_belief_collector_name,
        body=BeliefMessage(beliefs=beliefs).model_dump_json(),
        thread="beliefs",
    )

    await agent.handle_message(msg)

    # Expect bdi_agent.call to be triggered to add belief
    args = agent.bdi_agent.call.call_args.args
    assert args[0] == agentspeak.Trigger.addition
    assert args[1] == agentspeak.GoalType.belief
    assert args[2] == agentspeak.Literal("user_said", (agentspeak.Literal("Hello"),))


@pytest.mark.asyncio
async def test_incorrect_belief_collector_message(agent, mock_settings):
    """Test that incorrect message format triggers an exception."""
    msg = InternalMessage(
        to="bdi_agent",
        sender=mock_settings.agent_settings.bdi_belief_collector_name,
        body=json.dumps({"bad_format": "bad_format"}),
        thread="beliefs",
    )

    await agent.handle_message(msg)

    agent.bdi_agent.call.assert_not_called()  # did not set belief


@pytest.mark.asyncio
async def test():
    pass


@pytest.mark.asyncio
async def test_handle_llm_response(agent):
    """Test that LLM responses are forwarded to the Robot Speech Agent"""
    msg = InternalMessage(
        to="bdi_agent", sender=settings.agent_settings.llm_name, body="This is the LLM reply"
    )

    await agent.handle_message(msg)

    # Verify forward
    assert agent.send.called
    sent_msg = agent.send.call_args[0][0]
    assert sent_msg.to == settings.agent_settings.robot_speech_name
    assert "This is the LLM reply" in sent_msg.body


@pytest.mark.asyncio
async def test_custom_actions(agent):
    agent._send_to_llm = MagicMock(side_effect=agent.send)  # Mock specific method

    # Initialize actions manually since we didn't call setup with real file
    agent._add_custom_actions()

    # Find the action
    action_fn = None
    for (functor, _), fn in agent.actions.actions.items():
        if functor == ".reply":
            action_fn = fn
            break

    assert action_fn is not None

    # Invoke action
    mock_term = MagicMock()
    mock_term.args = ["Hello", "Norm", "Goal"]
    mock_intention = MagicMock()

    # Run generator
    gen = action_fn(agent, mock_term, mock_intention)
    next(gen)  # Execute

    agent._send_to_llm.assert_called_with("Hello", "Norm", "Goal")

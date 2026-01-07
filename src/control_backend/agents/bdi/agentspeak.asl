phase("0e0f239c-efe9-442c-bdd7-3aabfccd1c49").
keyword_said(Keyword) :- (user_said(Message) & .substring(Keyword, Message, Pos)) & (Pos >= 0).


+!reply_with_goal(Goal)
  :   user_said(Message)
  <-  +responded_this_turn;
      .findall(Norm, norm(Norm), Norms);
      .reply_with_goal(Message, Norms, Goal).

+!say(Text)
  <-  +responded_this_turn;
      .say(Text).

+!reply
  :   user_said(Message)
  <-  +responded_this_turn;
      .findall(Norm, norm(Norm), Norms);
      .reply(Message, Norms).

+user_said(Message)
  :   phase("0e0f239c-efe9-442c-bdd7-3aabfccd1c49")
  <-  .notify_user_said(Message);
      -responded_this_turn;
      !check_triggers;
      !transition_phase.

+!transition_phase
  :   phase("0e0f239c-efe9-442c-bdd7-3aabfccd1c49") &
      not responded_this_turn
  <-  -phase("0e0f239c-efe9-442c-bdd7-3aabfccd1c49");
      +phase("1fc60869-86db-483d-b475-b8ecdec4bba8");
      ?user_said(Message);
      -+user_said(Message);
      .notify_transition_phase("0e0f239c-efe9-442c-bdd7-3aabfccd1c49", "1fc60869-86db-483d-b475-b8ecdec4bba8").

+user_said(Message)
  :   phase("1fc60869-86db-483d-b475-b8ecdec4bba8")
  <-  .notify_user_said(Message);
      -responded_this_turn;
      !check_triggers;
      !transition_phase.

+!transition_phase
  :   phase("1fc60869-86db-483d-b475-b8ecdec4bba8") &
      not responded_this_turn
  <-  -phase("1fc60869-86db-483d-b475-b8ecdec4bba8");
      +phase("end");
      ?user_said(Message);
      -+user_said(Message);
      .notify_transition_phase("1fc60869-86db-483d-b475-b8ecdec4bba8", "end").

+user_said(Message)
  :   phase("end")
  <-  !reply.

+!check_triggers
  <-  true.

+!transition_phase
  <-  true.

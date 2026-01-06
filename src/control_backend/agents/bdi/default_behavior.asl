norms("").

+user_said(Message) : norms(Norms) <-
  -user_said(Message);
  .reply(Message, Norms).

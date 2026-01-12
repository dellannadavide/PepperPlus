norms("").

+user_said(Message) : norms(Norms) <-
  .notify_user_said(Message);
  -user_said(Message);
  .reply(Message, Norms).

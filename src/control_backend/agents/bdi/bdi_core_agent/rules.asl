norms("").
goals("").

+user_said(Message) : norms(Norms) & goals(Goals) <-
  -user_said(Message);
  .reply(Message, Norms, Goals).

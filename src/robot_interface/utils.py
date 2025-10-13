zmq_socket_type_complement = {
    0: 0,  # PAIR - PAIR
    1: 2,  # PUB - SUB
    2: 1,  # SUB - PUB
    3: 4,  # REQ - REP
    4: 3,  # REP - REQ
    5: 6,  # DEALER - ROUTER
    6: 5,  # ROUTER - DEALER
    7: 8,  # PULL - PUSH
    8: 7,  # PUSH - PULL
}

zmq_socket_type_int_to_str = {
    0: "PAIR",
    1: "PUB",
    2: "SUB",
    3: "REQ",
    4: "REP",
    5: "DEALER",
    6: "ROUTER",
    7: "PULL",
    8: "PUSH",
}

zmq_socket_type_str_to_int = {value: key for key, value in zmq_socket_type_int_to_str.items()}

package com.cybercafe.model.states;

public enum OnlineState {
    
    ONLINE(0, "Online"),
    OFFLINE(1, "Offline"),
    END(2, "End");

    private final Integer val;
    private final String desc;

    private OnlineState(Integer val, String desc) {
        this.val = val;
        this.desc = desc;
    }

    public Integer getVal() {
        return val;
    }

    public String getDesc() {
        return desc;
    }
}

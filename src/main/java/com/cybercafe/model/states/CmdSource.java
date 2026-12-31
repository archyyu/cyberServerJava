package com.cybercafe.model.states;

public enum CmdSource {
    
    Cashier(0, "Cashier"),
    Client(1, "Client"),
    END(2, "End");

    private final Integer val;
    private final String desc;
    
    private CmdSource(Integer val, String desc) {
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

package com.cybercafe.model.states;

public enum PayMethod {
    
    CASH(0, "Cash"),
    CARD(1, "Card"),
    MOBILE(2, "Mobile Payment"),
    END(3, "End");

    private final Integer val;
    private final String desc;

    private PayMethod(Integer val, String desc) {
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

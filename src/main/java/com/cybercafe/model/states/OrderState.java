package com.cybercafe.model.states;

public enum OrderState {
    
    PENDING(0, "Pending"),
    IN_PROGRESS(1, "In Progress"),
    PAID(2, "Paid"),
    COMPLETED(3, "Completed"),
    CANCELLED(4, "Cancelled");

    private final Integer val;
    private final String desc;

    private OrderState(Integer val, String desc) {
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

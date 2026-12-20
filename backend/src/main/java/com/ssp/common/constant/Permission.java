package com.ssp.common.constant;

public final class Permission {

    private Permission() {
    }

    public static final String USER = "/user";
    public static final String USER_GET_ME = USER + "/me";
    public static final String USER_CREATE = USER + "/create";
    public static final String USER_READ = USER + "/read";
    public static final String USER_DELETE = USER + "/delete";

    public static boolean covers(String granted, String required) {
        if (!required.startsWith("/")) return false;
        return required.equals(granted) || required.startsWith(granted + "/");
    }

}

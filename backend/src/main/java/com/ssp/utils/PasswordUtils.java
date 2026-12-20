package com.ssp.utils;

import java.nio.charset.StandardCharsets;
import java.text.Normalizer;

public final class PasswordUtils {
    private PasswordUtils() {
    }

    public final static int MAX_BYTES = 72;

    public static String normalize(String password) {
        if (password == null) {
            return "";
        }
        return Normalizer.normalize(password, Normalizer.Form.NFKC);
    }

    public static boolean isWithinByteLimit(String password) {
        return password == null || password.getBytes(StandardCharsets.UTF_8).length <= MAX_BYTES;
    }
}

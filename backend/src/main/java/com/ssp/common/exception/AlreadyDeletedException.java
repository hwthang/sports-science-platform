package com.ssp.common.exception;

import java.util.UUID;

public class AlreadyDeletedException extends RuntimeException {
    public AlreadyDeletedException() {
        super("Resource has already been deleted");
    }

    public AlreadyDeletedException(String message) {
        super(message);
    }

    public AlreadyDeletedException(String resourceName, UUID resourceUuid) {
        super(resourceName + " (uuid: " + resourceUuid + ") has already been deleted");
    }
}

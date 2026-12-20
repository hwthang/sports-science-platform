package com.ssp.common.annotation;

import com.ssp.common.constant.Permission;
import java.lang.annotation.*;

@Target({ElementType.METHOD, ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface Authorize {
    String[] value();

    boolean all() default false;
}

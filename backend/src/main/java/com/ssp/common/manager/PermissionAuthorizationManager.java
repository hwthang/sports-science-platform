package com.ssp.common.manager;

import com.ssp.common.annotation.Authorize;
import com.ssp.common.constant.Permission;
import org.aopalliance.intercept.MethodInvocation;
import org.springframework.aop.support.AopUtils;
import org.springframework.core.annotation.AnnotatedElementUtils;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.authorization.AuthorizationDecision;
import org.springframework.security.authorization.AuthorizationManager;
import org.springframework.security.authorization.AuthorizationResult;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;

import java.lang.reflect.Method;
import java.util.Arrays;
import java.util.Set;
import java.util.function.Predicate;
import java.util.function.Supplier;
import java.util.stream.Collectors;

public class PermissionAuthorizationManager implements AuthorizationManager<MethodInvocation> {
    @Override
    public AuthorizationResult authorize(
            Supplier<? extends Authentication> authentication, MethodInvocation invocation
    ){
        Method method = invocation.getMethod();
        Class<?> targetClass = AopUtils.getTargetClass(invocation.getThis());
        Method specific = AopUtils.getMostSpecificMethod(method, targetClass);

        Authorize authorize = AnnotatedElementUtils.findMergedAnnotation(specific, Authorize.class);
        if(authorize == null){
            authorize = AnnotatedElementUtils.findMergedAnnotation(targetClass, Authorize.class);
        }

        if (authorize == null){
            return new AuthorizationDecision(false);
        }

        Authentication auth = authentication.get();
        if(auth == null || !auth.isAuthenticated() || auth instanceof AnonymousAuthenticationToken){
            return new AuthorizationDecision(false);
        }

        Set<String> granted = auth.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toSet());

        Set<String> required = Arrays.stream(authorize.value())
                .collect(Collectors.toSet());

        if(required.isEmpty()){
            return new AuthorizationDecision(false);
        }

        Predicate<String> sastified = r -> granted.stream().anyMatch(g->Permission.covers(g,r));

        boolean ok = authorize.all()
                ? required.stream().allMatch(sastified)
                : required.stream().anyMatch(sastified);

        return new AuthorizationDecision(ok);
    }
}

package com.ssp.controller.user;

import com.ssp.common.annotation.Authorize;
import com.ssp.common.constant.Permission;
import com.ssp.dto.user.UserResponseDto;
import com.ssp.service.user.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    @Authorize(Permission.USER_GET_ME)
    public ResponseEntity<UserResponseDto> getMe(@AuthenticationPrincipal Jwt jwt){
        Long userId = Long.valueOf(jwt.getSubject());
        return ResponseEntity.ok(userService.getMe(userId));
    }

}

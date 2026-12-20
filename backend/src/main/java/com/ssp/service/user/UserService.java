package com.ssp.service.user;

import com.ssp.dto.user.UserResponseDto;
import com.ssp.entity.user.User;
import com.ssp.mapper.user.UserMapper;
import com.ssp.repository.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;

    @Transactional
    public UserResponseDto getMe(Long id) {
        User user = userRepository.findWithPermissionsById(id).orElse(null);
        return userMapper.toResponse(user);

    }
}

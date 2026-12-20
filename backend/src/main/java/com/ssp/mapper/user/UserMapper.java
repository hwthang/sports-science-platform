package com.ssp.mapper.user;

import com.ssp.dto.user.UserResponseDto;
import com.ssp.entity.user.User;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.ERROR)
public interface UserMapper {
    UserResponseDto toResponse(User user);
}

package com.rainbowforest.userservice.service;

import com.rainbowforest.userservice.entity.User;
import com.rainbowforest.userservice.entity.UserDetails;
import com.rainbowforest.userservice.entity.UserRole;
import com.rainbowforest.userservice.repository.UserRepository;
import com.rainbowforest.userservice.repository.UserRoleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@Transactional
public class UserServiceImpl implements UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserRoleRepository userRoleRepository;

    @Override
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @Override
    public User getUserById(Long id) {
        return userRepository.getOne(id);
    }

    @Override
    public User getUserByName(String userName) {
        return userRepository.findByUserName(userName);
    }

    @Override
    public User saveUser(User user) {
        if (user.getActive() == 0) {
            user.setActive(1);
        }
        if (user.getRole() == null) {
            UserRole role = userRoleRepository.findUserRoleByRoleName("ROLE_USER");
            user.setRole(role);
        }
        return userRepository.save(user);
    }

    @Override
    public void deleteUser(Long id) {
        userRepository.deleteById(id);
    }

    @Override
    public User updateUser(Long id, User userDetails) {
        User user = userRepository.findById(id).orElse(null);
        if (user != null) {
            user.setUserName(userDetails.getUserName());
            if (userDetails.getUserPassword() != null && !userDetails.getUserPassword().isEmpty()) {
                user.setUserPassword(userDetails.getUserPassword());
            }
            user.setActive(userDetails.getActive());
            if (userDetails.getRole() != null) {
                UserRole role = userRoleRepository.findUserRoleByRoleName(userDetails.getRole().getRoleName());
                if (role != null) user.setRole(role);
            }
            if (userDetails.getUserDetails() != null && userDetails.getUserDetails().getEmail() != null) {
                if (user.getUserDetails() != null) {
                    user.getUserDetails().setEmail(userDetails.getUserDetails().getEmail());
                } else {
                    UserDetails newUserDetails = userDetails.getUserDetails();
                    if (newUserDetails.getFirstName() == null) newUserDetails.setFirstName(user.getUserName());
                    if (newUserDetails.getLastName() == null) newUserDetails.setLastName("");
                    user.setUserDetails(newUserDetails);
                }
            }
            return userRepository.save(user);
        }
        return null;
    }
}

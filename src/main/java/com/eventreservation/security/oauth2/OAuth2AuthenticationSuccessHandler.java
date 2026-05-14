package com.eventreservation.security.oauth2;

import com.eventreservation.entity.User;
import com.eventreservation.repository.UserRepository;
import com.eventreservation.security.jwt.JwtUtils;
import com.eventreservation.security.service.UserDetailsImpl;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Map;
import java.util.Optional;

@Component
public class OAuth2AuthenticationSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtUtils jwtUtils;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                        Authentication authentication) throws IOException, ServletException {

        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();
        Map<String, Object> attributes = oAuth2User.getAttributes();

        String login = (String) attributes.get("login");
        String name = (String) attributes.get("name");

        // Buscar o crear usuario
        Optional<User> existingUser = userRepository.findByUsername(login);
        User user;

        if (existingUser.isPresent()) {
            user = existingUser.get();
        } else {
            user = new User();
            user.setUsername(login);
            user.setPassword(login); // No se usa para OAuth
            user.setFirstname(name != null ? name.split(" ")[0] : login);
            user.setLastname(name != null && name.split(" ").length > 1 ? name.split(" ")[1] : "");
            user.setRole(User.UserRole.ROLE_USER);
            userRepository.save(user);
        }

        // Generar JWT
        UserDetailsImpl userDetails = UserDetailsImpl.build(user);
        String jwt = jwtUtils.generateJwtToken(userDetails);

        // Redirigir al frontend con el token
        response.sendRedirect("http://localhost:3000/oauth2/callback?token=" + jwt);
    }
}
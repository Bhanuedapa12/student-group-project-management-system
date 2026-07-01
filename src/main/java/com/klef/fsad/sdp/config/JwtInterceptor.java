package com.klef.fsad.sdp.config;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

@Component
public class JwtInterceptor implements HandlerInterceptor {

    @Autowired
    private JwtUtilizer jwtUtilizer;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        // Allow CORS pre-flight requests (OPTIONS method)
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return true;
        }

        String authHeader = request.getHeader("Authorization");

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write("Missing or invalid Authorization header");
            return false;
        }

        String token = authHeader.substring(7);

        try {
            if (jwtUtilizer.isTokenExpired(token)) {
                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                response.getWriter().write("Token has expired");
                return false;
            }

            String username = jwtUtilizer.extractUsername(token);
            String role = jwtUtilizer.extractRole(token);
            Long id = jwtUtilizer.extractId(token);

            // Store attributes in the request for use in controllers
            request.setAttribute("userId", id);
            request.setAttribute("userRole", role);
            request.setAttribute("username", username);

            // Access validation check (e.g. ensure admin routes are only accessed by admin)
            String uri = request.getRequestURI();
            if (uri.startsWith("/api/admin") && !"ADMIN".equalsIgnoreCase(role)) {
                response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                response.getWriter().write("Access denied. Admin role required.");
                return false;
            }

            if (uri.startsWith("/api/student") && !"STUDENT".equalsIgnoreCase(role)) {
                response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                response.getWriter().write("Access denied. Student role required.");
                return false;
            }

            return true;

        } catch (Exception e) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write("Unauthorized: Invalid token signature or format");
            return false;
        }
    }
}

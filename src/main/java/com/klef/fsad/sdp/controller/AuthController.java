package com.klef.fsad.sdp.controller;

import com.klef.fsad.sdp.config.JwtUtilizer;
import com.klef.fsad.sdp.model.Admin;
import com.klef.fsad.sdp.model.Student;
import com.klef.fsad.sdp.services.AdminService;
import com.klef.fsad.sdp.services.StudentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AdminService adminService;

    @Autowired
    private StudentService studentService;

    @Autowired
    private JwtUtilizer jwtUtilizer;

    @PostMapping("/admin/register")
    public ResponseEntity<?> registerAdmin(@RequestBody Admin admin) {
        try {
            Admin registered = adminService.registerAdmin(admin);
            return ResponseEntity.ok(registered);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @PostMapping("/admin/login")
    public ResponseEntity<?> loginAdmin(@RequestBody Map<String, String> credentials) {
        String username = credentials.get("username");
        String password = credentials.get("password");

        Admin admin = adminService.loginAdmin(username, password);
        if (admin != null) {
            String token = jwtUtilizer.generateToken(admin.getUsername(), admin.getRole(), admin.getId());
            Map<String, Object> response = new HashMap<>();
            response.put("token", token);
            response.put("id", admin.getId());
            response.put("name", admin.getUsername());
            response.put("role", admin.getRole());
            response.put("username", admin.getUsername());
            response.put("email", admin.getEmail());
            return ResponseEntity.ok(response);
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid Admin credentials");
    }

    @PostMapping("/student/register")
    public ResponseEntity<?> registerStudent(@RequestBody Student student) {
        try {
            Student registered = studentService.registerStudent(student);
            return ResponseEntity.ok(registered);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @PostMapping("/student/login")
    public ResponseEntity<?> loginStudent(@RequestBody Map<String, String> credentials) {
        String username = credentials.get("username");
        String password = credentials.get("password");

        Student student = studentService.loginStudent(username, password);
        if (student != null) {
            String token = jwtUtilizer.generateToken(student.getName(), student.getRole(), student.getId());
            Map<String, Object> response = new HashMap<>();
            response.put("token", token);
            response.put("id", student.getId());
            response.put("name", student.getName());
            response.put("role", student.getRole());
            response.put("username", student.getName());
            response.put("email", student.getEmail());
            response.put("department", student.getDepartment());
            response.put("year", student.getYear());
            response.put("section", student.getSection());
            return ResponseEntity.ok(response);
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid Student credentials");
    }
}

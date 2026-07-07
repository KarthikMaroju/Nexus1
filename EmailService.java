package com.nexushr.service;

public interface EmailService {

    void sendVerificationEmail(String toEmail, String firstName, String verificationLink);

    void sendPasswordResetEmail(String toEmail, String firstName, String resetLink);
}

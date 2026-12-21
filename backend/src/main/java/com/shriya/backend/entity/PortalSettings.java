package com.shriya.backend.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "portal_settings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PortalSettings {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String portalName;

    private String supportEmail;

    private Integer maxApplications;

    private String internshipDuration;

    private Boolean emailNotifications;

    private Boolean registrationAlerts;

    private Boolean internshipAlerts;

    private Boolean weeklyReports;

    private Boolean darkMode;

    private Integer sessionTimeout;

    private Long applicationFeePaise;

    @Column(columnDefinition = "TEXT")
    private String collegeFeeRulesJson;

    private String razorpayMode;

    @Column(length = 2048)
    private String razorpayKeyIdEncrypted;

    @Column(length = 4096)
    private String razorpayKeySecretEncrypted;

    private String mvaLetterheadPath;

    private String ncplLetterheadPath;

    private String certificateTemplatePath;

    private String mvaCertificateTemplatePath;

    private String ncplCertificateTemplatePath;

    @Column(columnDefinition = "TEXT")
    private String mvaAcceptanceContent;

    @Column(columnDefinition = "TEXT")
    private String ncplAcceptanceContent;

    private Integer letterheadTopGapPoints;

    @Column(columnDefinition = "TEXT")
    private String mvaCertificateContent;

    @Column(columnDefinition = "TEXT")
    private String ncplCertificateContent;

    private String sessionName;

    private LocalDate completionDate;
}

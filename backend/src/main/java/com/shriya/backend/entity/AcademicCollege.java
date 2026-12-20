package com.shriya.backend.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "academic_colleges")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AcademicCollege {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private String universityName;

    @Column(nullable = false)
    private Boolean active;
}

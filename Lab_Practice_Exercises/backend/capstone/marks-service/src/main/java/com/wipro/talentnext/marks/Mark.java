package com.wipro.talentnext.marks;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "marks")
public class Mark {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private Long studentId;
    @Column(nullable = false)
    private Long courseId;
    @Column(nullable = false, length = 80)
    private String assessment;
    @Column(nullable = false)
    private int score;
    @Column(nullable = false)
    private int maxScore;

    protected Mark() {}

    public Mark(Long studentId, Long courseId, String assessment, int score, int maxScore) {
        this.studentId = studentId;
        this.courseId = courseId;
        this.assessment = assessment;
        this.score = score;
        this.maxScore = maxScore;
    }

    public Long getId() { return id; }
    public Long getStudentId() { return studentId; }
    public Long getCourseId() { return courseId; }
    public String getAssessment() { return assessment; }
    public int getScore() { return score; }
    public int getMaxScore() { return maxScore; }

    public void update(Long studentId, Long courseId, String assessment, int score, int maxScore) {
        this.studentId = studentId;
        this.courseId = courseId;
        this.assessment = assessment;
        this.score = score;
        this.maxScore = maxScore;
    }
}

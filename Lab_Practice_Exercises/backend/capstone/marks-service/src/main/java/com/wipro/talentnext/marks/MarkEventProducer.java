package com.wipro.talentnext.marks;

import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.KafkaException;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Component
public class MarkEventProducer {
    private static final Logger LOG = LoggerFactory.getLogger(MarkEventProducer.class);
    private final KafkaTemplate<String, String> kafka;

    public MarkEventProducer(KafkaTemplate<String, String> kafka) { this.kafka = kafka; }

    @Async
    public void publish(Mark mark) {
        String payload = "{\"markId\":" + mark.getId() + ",\"studentId\":" + mark.getStudentId()
                + ",\"courseId\":" + mark.getCourseId() + ",\"score\":" + mark.getScore() + "}";
        try {
            kafka.send("marks.recorded", mark.getId().toString(), payload)
                    .whenComplete((result, failure) -> {
                        if (failure != null) {
                            LOG.error("Failed to publish marks.recorded event for mark {}", mark.getId(), failure);
                        }
                    });
        } catch (KafkaException failure) {
            LOG.error("Failed to publish marks.recorded event for mark {}", mark.getId(), failure);
        }
    }
}

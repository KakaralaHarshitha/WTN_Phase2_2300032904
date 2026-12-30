package com.wipro.talentnext.marks;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "app.kafka.consumer.enabled", havingValue = "true")
public class MarkEventConsumer {
    private static final Logger log = LoggerFactory.getLogger(MarkEventConsumer.class);

    @KafkaListener(topics = "marks.recorded", groupId = "${spring.kafka.consumer.group-id}")
    public void onMarkRecorded(String event) {
        log.info("Consumed marks.recorded event: {}", event);
    }
}

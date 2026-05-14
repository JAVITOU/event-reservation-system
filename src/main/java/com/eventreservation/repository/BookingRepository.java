package com.eventreservation.repository;

import com.eventreservation.entity.Booking;
import com.eventreservation.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByUser(User user);
    List<Booking> findByEventId(Long eventId);
}
package com.eventreservation.service;

import com.eventreservation.dto.BookingRequest;
import com.eventreservation.dto.MessageResponse;
import com.eventreservation.entity.Booking;
import com.eventreservation.entity.Event;
import com.eventreservation.entity.User;
import com.eventreservation.repository.BookingRepository;
import com.eventreservation.repository.EventRepository;
import com.eventreservation.repository.UserRepository;
import com.eventreservation.security.service.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private UserRepository userRepository;

    @Transactional
    public Booking createBooking(BookingRequest bookingRequest) {



        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));



        Event event = eventRepository.findById(bookingRequest.getEventId())
                .orElseThrow(() -> new RuntimeException("Evento no encontrado"));



        List<Booking> existingBookings = bookingRepository.findByEventId(event.getId());
        int totalBookedTickets = existingBookings.stream()
                .filter(b -> b.getStatus() == Booking.BookingStatus.CONFIRMED)
                .mapToInt(Booking::getQuantity)
                .sum();

        int availableTickets = event.getCapacity() - totalBookedTickets;

        if (bookingRequest.getQuantity() > availableTickets) {
            throw new RuntimeException("No hay suficientes cupos disponibles. Cupos disponibles: " + availableTickets);
        }

        // Crear reserva
        Booking booking = new Booking();
        booking.setEvent(event);
        booking.setUser(user);
        booking.setQuantity(bookingRequest.getQuantity());

        // Calcular total automáticamente
        BigDecimal totalAmount = event.getPricePerTicket()
                .multiply(BigDecimal.valueOf(bookingRequest.getQuantity()));
        booking.setTotalAmount(totalAmount);

        return bookingRepository.save(booking);
    }

    public List<Booking> getMyBookings() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        return bookingRepository.findByUser(user);
    }

    @Transactional
    public MessageResponse cancelBooking(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Reserva no encontrada"));


        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

        if (!booking.getUser().getId().equals(userDetails.getId())) {
            throw new RuntimeException("No tienes permiso para cancelar esta reserva");
        }

        booking.setStatus(Booking.BookingStatus.CANCELLED);
        bookingRepository.save(booking);

        return new MessageResponse("Reserva cancelada exitosamente");
    }
}
package com.eventreservation.dto;

import lombok.Data;

@Data
public class BookingRequest {
    private Long eventId;
    private Integer quantity;
}
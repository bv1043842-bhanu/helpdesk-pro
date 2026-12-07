package com.helpdesk.dto;
import com.helpdesk.entity.TicketPriority;
import com.helpdesk.entity.TicketStatus;
import jakarta.validation.constraints.*;
public class TicketRequests {
  public record Create(@NotBlank @Size(max=150) String title,
    @NotBlank @Size(max=5000) String description,
    @NotBlank @Size(max=120) String requesterName,
    @NotBlank @Email @Size(max=180) String requesterEmail, TicketPriority priority) {}
  public record Update(@NotBlank @Size(max=150) String title,
    @NotBlank @Size(max=5000) String description,
    @NotBlank @Size(max=120) String requesterName,
    @NotBlank @Email @Size(max=180) String requesterEmail, TicketPriority priority) {}
  public record Status(@NotNull TicketStatus status) {}
}

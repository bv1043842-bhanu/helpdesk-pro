package com.helpdesk.repository;
import com.helpdesk.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface TicketRepository extends JpaRepository<Ticket,Long> {
  List<Ticket> findAllByOrderByCreatedAtDesc();
  long countByStatus(TicketStatus status);
}

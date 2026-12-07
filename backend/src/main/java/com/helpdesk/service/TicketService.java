package com.helpdesk.service;
import com.helpdesk.dto.TicketRequests;
import com.helpdesk.entity.*;
import com.helpdesk.repository.TicketRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
@Service @Transactional
public class TicketService {
  private final TicketRepository repo;
  public TicketService(TicketRepository repo){this.repo=repo;}
  @Transactional(readOnly=true) public List<Ticket> all(){return repo.findAllByOrderByCreatedAtDesc();}
  @Transactional(readOnly=true) public Ticket one(Long id){return repo.findById(id).orElseThrow(()->new IllegalArgumentException("Ticket not found: "+id));}
  public Ticket create(TicketRequests.Create r){return repo.save(new Ticket(r.title().trim(),r.description().trim(),r.requesterName().trim(),r.requesterEmail().trim().toLowerCase(),r.priority()));}
  public Ticket update(Long id,TicketRequests.Update r){Ticket t=one(id);t.updateDetails(r.title().trim(),r.description().trim(),r.requesterName().trim(),r.requesterEmail().trim().toLowerCase(),r.priority());return repo.save(t);}
  public Ticket status(Long id,TicketStatus s){Ticket t=one(id);t.setStatus(s);return repo.save(t);}
  public void delete(Long id){repo.delete(one(id));}
  @Transactional(readOnly=true) public Stats stats(){return new Stats(repo.count(),repo.countByStatus(TicketStatus.OPEN),repo.countByStatus(TicketStatus.IN_PROGRESS),repo.countByStatus(TicketStatus.RESOLVED),repo.countByStatus(TicketStatus.CLOSED));}
  public record Stats(long total,long open,long inProgress,long resolved,long closed){}
}

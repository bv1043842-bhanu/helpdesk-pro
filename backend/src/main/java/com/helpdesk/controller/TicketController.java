package com.helpdesk.controller;

import com.helpdesk.dto.TicketRequests;
import com.helpdesk.entity.Ticket;
import com.helpdesk.service.TicketService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {

    private final TicketService service;

    public TicketController(TicketService service) {
        this.service = service;
    }

    @GetMapping
    public List<Ticket> all() {
        return service.all();
    }

    @GetMapping("/{id}")
    public Ticket one(@PathVariable Long id) {
        return service.one(id);
    }

    // Create ticket
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Ticket create(@Valid @RequestBody TicketRequests.Create r) {
        return service.create(r);
    }

    @PutMapping("/{id}")
    public Ticket update(@PathVariable Long id,
                         @Valid @RequestBody TicketRequests.Update r) {
        return service.update(id, r);
    }

    @PatchMapping("/{id}/status")
    public Ticket status(@PathVariable Long id,
                         @Valid @RequestBody TicketRequests.Status r) {
        return service.status(id, r.status());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }

    @GetMapping("/stats")
    public TicketService.Stats stats() {
        return service.stats();
    }
}
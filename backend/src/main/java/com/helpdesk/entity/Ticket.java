package com.helpdesk.entity;
import jakarta.persistence.*;
import java.time.LocalDateTime;
@Entity @Table(name="tickets")
public class Ticket {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
  @Column(nullable=false,length=150) private String title;
  @Column(nullable=false,columnDefinition="TEXT") private String description;
  @Column(nullable=false,length=120) private String requesterName;
  @Column(nullable=false,length=180) private String requesterEmail;
  @Enumerated(EnumType.STRING) @Column(nullable=false,length=30) private TicketStatus status=TicketStatus.OPEN;
  @Enumerated(EnumType.STRING) @Column(nullable=false,length=30) private TicketPriority priority=TicketPriority.MEDIUM;
  @Column(nullable=false,updatable=false) private LocalDateTime createdAt;
  private LocalDateTime updatedAt;
  protected Ticket() {}
  public Ticket(String title,String description,String requesterName,String requesterEmail,TicketPriority priority) {
    this.title=title; this.description=description; this.requesterName=requesterName;
    this.requesterEmail=requesterEmail; this.priority=priority==null?TicketPriority.MEDIUM:priority;
  }
  @PrePersist void createTimes(){createdAt=LocalDateTime.now();updatedAt=createdAt;}
  @PreUpdate void updateTime(){updatedAt=LocalDateTime.now();}
  public Long getId(){return id;} public String getTitle(){return title;}
  public String getDescription(){return description;} public String getRequesterName(){return requesterName;}
  public String getRequesterEmail(){return requesterEmail;} public TicketStatus getStatus(){return status;}
  public TicketPriority getPriority(){return priority;} public LocalDateTime getCreatedAt(){return createdAt;}
  public LocalDateTime getUpdatedAt(){return updatedAt;}
  public void updateDetails(String t,String d,String n,String e,TicketPriority p){
    title=t;description=d;requesterName=n;requesterEmail=e;if(p!=null)priority=p;
  }
  public void setStatus(TicketStatus s){status=s;}
}

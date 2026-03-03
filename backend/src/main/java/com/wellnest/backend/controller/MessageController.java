package com.wellnest.backend.controller;

import com.wellnest.backend.entity.Message;
import com.wellnest.backend.entity.User;
import com.wellnest.backend.payload.response.MessageResponse;
import com.wellnest.backend.repository.MessageRepository;
import com.wellnest.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/messages")
public class MessageController {

    @Autowired
    MessageRepository messageRepository;

    @Autowired
    UserRepository userRepository;

    @GetMapping("/{otherUserId}")
    public ResponseEntity<?> getConversation(@PathVariable Long otherUserId) {
        Optional<User> userOpt = getCurrentUser();
        if (userOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: User not found!"));
        }
        Long myId = userOpt.get().getId();

        List<Message> history = messageRepository
                .findBySenderIdAndReceiverIdOrSenderIdAndReceiverIdOrderByTimestampAsc(
                        myId, otherUserId, otherUserId, myId);

        return ResponseEntity.ok(history);
    }

    @PostMapping
    public ResponseEntity<?> sendMessage(@RequestBody Map<String, String> payload) {
        Optional<User> userOpt = getCurrentUser();
        if (userOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: User not found!"));
        }

        Long senderId = userOpt.get().getId();
        String receiverIdStr = payload.get("receiverId");
        String content = payload.get("content");

        if (receiverIdStr == null || content == null || content.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Missing receiverId or content."));
        }

        Long receiverId;
        try {
            receiverId = Long.parseLong(receiverIdStr);
        } catch (NumberFormatException e) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Invalid receiverId format."));
        }

        Message msg = Message.builder()
                .senderId(senderId)
                .receiverId(receiverId)
                .content(content.trim())
                .timestamp(LocalDateTime.now())
                .build();

        Message savedMsg = messageRepository.save(msg);
        return ResponseEntity.ok(savedMsg);
    }

    @PutMapping("/read/{senderId}")
    public ResponseEntity<?> markMessagesAsRead(@PathVariable Long senderId) {
        Optional<User> userOpt = getCurrentUser();
        if (userOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: User not found!"));
        }

        Long myId = userOpt.get().getId();
        messageRepository.markMessagesAsRead(senderId, myId);

        return ResponseEntity.ok(new MessageResponse("Messages marked as read"));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<?> getUnreadCount() {
        Optional<User> userOpt = getCurrentUser();
        if (userOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: User not found!"));
        }

        Long myId = userOpt.get().getId();
        Long count = messageRepository.countByReceiverIdAndIsReadFalse(myId);

        return ResponseEntity.ok(Map.of("unreadCount", count));
    }

    private Optional<User> getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof UserDetails)) {
            return Optional.empty();
        }
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        return userRepository.findByUsername(userDetails.getUsername());
    }
}

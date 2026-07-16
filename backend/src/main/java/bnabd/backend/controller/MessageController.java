package bnabd.backend.controller;

import bnabd.backend.dto.MessageDto;
import bnabd.backend.dto.ConversationDto;
import bnabd.backend.service.MessageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
public class MessageController {

    private final MessageService messageService;

    // Wysyłanie nowej wiadomości
    @PostMapping
    public ResponseEntity<MessageDto> sendMessage(@Valid @RequestBody MessageDto messageDto, Principal principal) {
        MessageDto sentMessage = messageService.sendMessage(messageDto, principal.getName());
        return new ResponseEntity<>(sentMessage, HttpStatus.CREATED);
    }

    // Pobieranie historii czatu dla danej nieruchomości z konkretnym użytkownikiem
    @GetMapping("/property/{propertyId}/chat/{withUserId}")
    public ResponseEntity<List<MessageDto>> getChatHistory(
            @PathVariable Long propertyId,
            @PathVariable Long withUserId,
            Principal principal) {
        List<MessageDto> chatHistory = messageService.getChatHistory(propertyId, withUserId, principal.getName());
        return ResponseEntity.ok(chatHistory);
    }

    // Pobieranie listy konwersacji
    @GetMapping("/conversations")
    public ResponseEntity<List<ConversationDto>> getConversations(Principal principal) {
        List<ConversationDto> conversations = messageService.getUserConversations(principal.getName());
        return ResponseEntity.ok(conversations);
    }
}
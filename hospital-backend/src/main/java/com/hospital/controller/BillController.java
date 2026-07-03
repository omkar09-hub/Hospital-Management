package com.hospital.controller;

import com.hospital.model.Bill;
import com.hospital.repository.BillRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/bills")
public class BillController {

    @Autowired
    private BillRepository billRepository;

    @GetMapping
    public List<Bill> getAllBills() {
        return billRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Bill> getBillById(@PathVariable Long id) {
        return billRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/patient/{patientId}")
    public List<Bill> getBillsByPatient(@PathVariable Long patientId) {
        return billRepository.findByPatientId(patientId);
    }

    @GetMapping("/pending")
    public List<Bill> getPendingBills() {
        return billRepository.findByPaymentStatus(Bill.PaymentStatus.PENDING);
    }

    @PostMapping
    public Bill createBill(@RequestBody Bill bill) {
        if (bill.getNetAmount() == null) {
            bill.setNetAmount(bill.getTotalAmount().subtract(
                    bill.getDiscountAmount() != null ? bill.getDiscountAmount() : java.math.BigDecimal.ZERO));
        }
        return billRepository.save(bill);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Bill> updateBill(@PathVariable Long id, @RequestBody Bill billDetails) {
        return billRepository.findById(id).map(bill -> {
            bill.setBillDate(billDetails.getBillDate());
            bill.setTotalAmount(billDetails.getTotalAmount());
            bill.setDiscountAmount(billDetails.getDiscountAmount());
            bill.setNetAmount(billDetails.getNetAmount());
            bill.setPaidAmount(billDetails.getPaidAmount());
            bill.setPaymentStatus(billDetails.getPaymentStatus());
            bill.setPaymentMethod(billDetails.getPaymentMethod());
            bill.setNotes(billDetails.getNotes());
            return ResponseEntity.ok(billRepository.save(bill));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/{id}/payment")
    public ResponseEntity<Bill> recordPayment(@PathVariable Long id,
                                               @RequestParam java.math.BigDecimal amount,
                                               @RequestParam Bill.PaymentMethod method) {
        return billRepository.findById(id).map(bill -> {
            bill.setPaidAmount(bill.getPaidAmount().add(amount));
            bill.setPaymentMethod(method);
            if (bill.getPaidAmount().compareTo(bill.getNetAmount()) >= 0) {
                bill.setPaymentStatus(Bill.PaymentStatus.PAID);
            } else if (bill.getPaidAmount().compareTo(java.math.BigDecimal.ZERO) > 0) {
                bill.setPaymentStatus(Bill.PaymentStatus.PARTIAL);
            }
            return ResponseEntity.ok(billRepository.save(bill));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteBill(@PathVariable Long id) {
        return billRepository.findById(id).map(bill -> {
            billRepository.delete(bill);
            return ResponseEntity.ok().build();
        }).orElse(ResponseEntity.notFound().build());
    }
}

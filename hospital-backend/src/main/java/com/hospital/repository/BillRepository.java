package com.hospital.repository;

import com.hospital.model.Bill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface BillRepository extends JpaRepository<Bill, Long> {
    List<Bill> findByPatientId(Long patientId);
    List<Bill> findByPaymentStatus(Bill.PaymentStatus status);
    List<Bill> findByBillDateBetween(LocalDate startDate, LocalDate endDate);

    @Query("SELECT SUM(b.netAmount) FROM Bill b WHERE b.paymentStatus = 'PAID' AND b.billDate BETWEEN :startDate AND :endDate")
    BigDecimal sumPaidAmountBetween(LocalDate startDate, LocalDate endDate);

    @Query("SELECT COUNT(b) FROM Bill b WHERE b.paymentStatus = 'PENDING' OR b.paymentStatus = 'PARTIAL'")
    Long countPendingBills();
}

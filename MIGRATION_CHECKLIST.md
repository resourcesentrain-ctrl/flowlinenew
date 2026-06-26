# Phone Normalization Migration Checklist

Use this checklist to deploy the phone normalization system to production.

## Pre-Deployment

### 1. Review Documentation
- [ ] Read `PHONE_SYSTEM_SUMMARY.md` for overview
- [ ] Read `QUICK_START_PHONE.md` for operations guide
- [ ] Review `PHONE_NORMALIZATION.md` for technical details

### 2. Test in Development
- [ ] Run test suite: `npm run phone:test`
- [ ] Verify all 8 tests pass
- [ ] Check output format matches expectations

### 3. Database Backup
```bash
# Replace with your database name
mongodump --db flowline --out ./backup-$(date +%Y%m%d)
```
- [ ] Backup completed successfully
- [ ] Verify backup integrity
- [ ] Store backup in safe location
- [ ] Document backup location: `_______________________`

## Deployment Steps

### 4. Create Database Indexes
```bash
npm run phone:indexes
```
- [ ] Command executed successfully
- [ ] No errors in output
- [ ] Verify indexes created:
  ```javascript
  db.students.getIndexes()
  ```
- [ ] Confirm these indexes exist:
  - [ ] `uniq_phoneE164` (unique, sparse)
  - [ ] `phoneDigits_idx`
  - [ ] `phoneRaw_idx`

### 5. Run Backfill Script (Development First)
```bash
# Test on development database first
npm run phone:normalize
```
- [ ] Script started successfully
- [ ] Review progress output
- [ ] Check summary report:
  - [ ] Total processed: `_______`
  - [ ] Successfully normalized: `_______`
  - [ ] Skipped/Invalid: `_______`
  - [ ] Duplicates found: `_______`
  - [ ] Unique E164 numbers: `_______`
- [ ] No critical errors
- [ ] Execution time acceptable

### 6. Verify Normalization Results
```bash
# Run audit
curl http://localhost:3000/admin/api/phone-audit | json_pp
```
- [ ] Audit endpoint accessible
- [ ] Check metrics:
  - [ ] `withE164` percentage > 95%: `_______%`
  - [ ] `missingE164` count acceptable: `_______`
  - [ ] `duplicateGroups` count: `_______`
- [ ] Review `sampleMissing` if any
- [ ] Review `duplicatesByE164` if any

### 7. Spot Check Database
```javascript
// In MongoDB shell
// Check a few normalized records
db.students.find({}).limit(5).pretty()
```
- [ ] Verify fields present:
  - [ ] `phoneRaw` has original value
  - [ ] `phoneE164` in E.164 format
  - [ ] `phoneCountry` has country code
  - [ ] `phoneNational` has national number
  - [ ] `phoneDigits` has digits only
- [ ] Check a duplicate if any:
  - [ ] Primary has `duplicates[]` array
  - [ ] Duplicate has `mergedInto` and `isDuplicate: true`

### 8. Test API Endpoints

**Test Create (should reject duplicate):**
```bash
# Create new student with existing phone
curl -X POST http://localhost:3000/admin/api/students \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Test User","phone":"9876543210","email":"test@example.com","course":"Test","enrollmentDate":"2025-01-01","assignedSalesperson":"Test","tag":"New Student","batchId":"xxx"}'
```
- [ ] First creation succeeds
- [ ] Second creation with same phone returns 409
- [ ] Error message clear and helpful

**Test Update:**
```bash
# Update student phone
curl -X PATCH http://localhost:3000/admin/api/students?id=xxx \
  -H "Content-Type: application/json" \
  -d '{"phone":"+91 98765 43210"}'
```
- [ ] Update succeeds
- [ ] Phone normalized correctly
- [ ] Duplicate phone update returns 409

### 9. Test Frontend Integration
- [ ] Open student management page
- [ ] Create new student with various phone formats:
  - [ ] `9876543210` (10 digits)
  - [ ] `+91 98765 43210` (with spaces)
  - [ ] `919876543210` (with country code)
- [ ] Verify students created successfully
- [ ] Try creating duplicate phone
- [ ] Verify error message displayed
- [ ] Edit student phone number
- [ ] Verify update works

## Production Deployment

### 10. Production Backup
```bash
# Use production credentials
mongodump --uri="mongodb://prod-server/prod-db" --out ./prod-backup-$(date +%Y%m%d)
```
- [ ] Production backup completed
- [ ] Backup verified
- [ ] Backup stored securely
- [ ] Backup location documented: `_______________________`

### 11. Deploy Code to Production
- [ ] Merge branch to main
- [ ] Deploy to production
- [ ] Verify deployment successful
- [ ] Application starts without errors

### 12. Create Production Indexes
```bash
# On production environment
npm run phone:indexes
```
- [ ] Indexes created successfully
- [ ] No errors
- [ ] Verify indexes in production database

### 13. Run Production Backfill
```bash
# On production environment
npm run phone:normalize
```
- [ ] Script started
- [ ] Monitor progress
- [ ] Wait for completion
- [ ] Review summary report
- [ ] Document results:
  - [ ] Total processed: `_______`
  - [ ] Normalized: `_______`
  - [ ] Duplicates: `_______`
  - [ ] Execution time: `_______`

### 14. Verify Production Results
```bash
curl https://production-domain.com/admin/api/phone-audit
```
- [ ] Audit endpoint works
- [ ] Metrics acceptable
- [ ] Document production metrics:
  - [ ] Total students: `_______`
  - [ ] With E164: `_______`
  - [ ] Missing E164: `_______`
  - [ ] Duplicate groups: `_______`

### 15. Smoke Tests in Production
- [ ] Create new student via UI
- [ ] Phone normalizes correctly
- [ ] Duplicate prevention works
- [ ] Update student phone works
- [ ] Existing students still accessible
- [ ] No breaking changes observed

## Post-Deployment

### 16. Monitor Application
First 24 hours:
- [ ] Check application logs for errors
- [ ] Monitor API response times
- [ ] Check database performance
- [ ] Verify no increase in error rates
- [ ] User reports checked

### 17. Data Quality Review
- [ ] Run audit daily for first week
- [ ] Monitor duplicate detection
- [ ] Check for new invalid phones
- [ ] Review user-reported issues

### 18. Team Training
- [ ] Share documentation with team
- [ ] Explain new phone format requirements
- [ ] Demo audit endpoint usage
- [ ] Explain duplicate handling
- [ ] Answer team questions

### 19. Documentation Updates
- [ ] Update team wiki with phone system info
- [ ] Add phone format requirements to style guide
- [ ] Document audit endpoint in API docs
- [ ] Create runbook for common issues

## Rollback Plan (If Needed)

### 20. Rollback Procedure
If critical issues arise:
- [ ] Restore database from backup:
  ```bash
  mongorestore --db flowline ./backup-YYYYMMDD/flowline
  ```
- [ ] Revert code deployment
- [ ] Drop new indexes if causing issues:
  ```javascript
  db.students.dropIndex('uniq_phoneE164')
  db.students.dropIndex('phoneDigits_idx')
  db.students.dropIndex('phoneRaw_idx')
  ```
- [ ] Document issues encountered
- [ ] Plan fixes before retry

## Success Criteria

### 21. Deployment Successful If:
- [ ] All tests pass
- [ ] Indexes created successfully
- [ ] Backfill completed without errors
- [ ] >95% of phones normalized
- [ ] Duplicate prevention works
- [ ] No breaking changes
- [ ] Application performance acceptable
- [ ] No increase in error rates
- [ ] Team trained and documentation complete

## Ongoing Maintenance

### 22. Regular Tasks
**Weekly:**
- [ ] Run audit endpoint
- [ ] Review duplicate reports
- [ ] Check for invalid phones
- [ ] Monitor normalization coverage

**Monthly:**
- [ ] Review phone format patterns
- [ ] Check for new edge cases
- [ ] Update documentation if needed
- [ ] Team feedback review

**Quarterly:**
- [ ] Analyze duplicate trends
- [ ] Review and merge duplicate records if appropriate
- [ ] Performance tuning if needed
- [ ] Consider enhancements

## Notes & Issues

### Deployment Date: `___________________`
### Deployed By: `___________________`
### Production Database: `___________________`
### Backup Location: `___________________`

### Issues Encountered:
```
[Document any issues here]




```

### Resolutions:
```
[Document resolutions here]




```

### Additional Notes:
```
[Any other notes]




```

---

## Sign-Off

- [ ] Technical Lead: `___________________` Date: `___________`
- [ ] Database Admin: `___________________` Date: `___________`
- [ ] QA Lead: `___________________` Date: `___________`
- [ ] Product Owner: `___________________` Date: `___________`

---

✅ **DEPLOYMENT COMPLETE**

For support, refer to:
- `PHONE_NORMALIZATION.md` - Technical documentation
- `QUICK_START_PHONE.md` - Operations guide
- `PHONE_SYSTEM_SUMMARY.md` - Implementation summary


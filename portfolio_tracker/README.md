<!-- POST /api/auth/signup
POST /api/auth/login
POST /api/portfolio/add
GET /api/portfolio/value
GET /api/portfolio/list
DELETE /api/portfolio/remove/:schemeCode
GET /api/portfolio/history?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
GET /api/funds?search=bluechip&page=1&limit=20
GET /api/funds/:schemeCode/nav

Database Schema
User
{
  "_id": ObjectId,
  "name": String,
  "email": String,
  "passwordHash": String,
  "createdAt": Date
}

Portfolio
{
  "_id": ObjectId,
  "userId": ObjectId,
  "schemeCode": Number,
  "units": Number,
  "purchaseDate": Date,
  "createdAt": Date
}

Fund
{
  "_id": ObjectId,
  "schemeCode": Number,
  "schemeName": String,
  "fundHouse": String,
  "schemeType": String,
  "schemeCategory": String,
  "currentNav": Number
}

FundLatestNav
{
  "_id": ObjectId,
  "schemeCode": Number,
  "nav": Number,
  "date": String
}
FundNavHistory
{
  "_id": ObjectId,
  "schemeCode": Number,
  "nav": Number,
  "date": String
} -->

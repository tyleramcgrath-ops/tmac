/* Made-up sample records for the prototype. No real clients, competitors, people,
   scores or pages: every link goes to example.com. Each entry is one full topic record
   in the format described in TOPIC-RECORD.md. */
window.SAMPLE_TOPICS = [
  {
    "schemaVersion": 1,
    "id": "topic-101",
    "status": "suggested",
    "serviceLine": "tax",
    "title": "What to gather before a sales tax audit starts",
    "whyNow": "Three competitors wrote about sales tax audits in the past month. All of them explain what an audit is. None gives owners a list of records to pull together first.",
    "audience": "Owners and controllers at multi-location retailers",
    "searchPhrase": "how to prepare for a sales tax audit",
    "createdAt": "2026-12-15T14:00:00Z",
    "updatedAt": "2026-12-15T14:00:00Z",
    "externalIds": {
      "monitoring": "sample-101"
    },
    "source": {
      "type": "competitor_posts",
      "foundBy": "monitoring",
      "foundAt": "2026-12-15T14:00:00Z"
    },
    "signals": [
      {
        "kind": "competitor_post",
        "publisher": "Competitor A",
        "title": "Sales tax audits: an overview",
        "url": "https://www.example.com/competitor-a/sales-tax-audits-an-overview",
        "date": "2026-12-15",
        "takeaway": "Explains the stages of an audit, with no steps for the reader."
      },
      {
        "kind": "competitor_post",
        "publisher": "Competitor B",
        "title": "Five sales tax audit triggers",
        "url": "https://www.example.com/competitor-b/five-sales-tax-audit-triggers",
        "date": "2026-12-09",
        "takeaway": "Lists reasons a business may be selected. Short, and has no sources."
      },
      {
        "kind": "competitor_post",
        "publisher": "Competitor C",
        "title": "Is your business ready for a sales tax audit?",
        "url": "https://www.example.com/competitor-c/is-your-business-ready-for-a-sales-tax-audit",
        "date": "2026-11-24",
        "takeaway": "Ends with a contact form instead of an answer."
      }
    ],
    "coverage": {
      "covered": [
        "What an audit is and how long it may take",
        "Common reasons a business is selected"
      ],
      "missed": [
        "A list of records to gather, by month",
        "Who should talk to the auditor",
        "What to do when a record is missing"
      ],
      "ourPages": []
    },
    "history": [
      {
        "at": "2026-12-15T14:00:00Z",
        "by": "Monitoring tool",
        "from": null,
        "to": "suggested"
      }
    ]
  },
  {
    "schemaVersion": 1,
    "id": "topic-102",
    "status": "suggested",
    "serviceLine": "tax",
    "title": "Moving to Florida: what your old state may still ask for",
    "whyNow": "Posts about changing residency keep coming back every winter. Most cover the reasons to move. Few cover the questions a former state may raise afterward.",
    "audience": "Business owners and families relocating to Florida",
    "searchPhrase": "change residency to florida taxes",
    "createdAt": "2026-12-11T14:00:00Z",
    "updatedAt": "2026-12-11T14:00:00Z",
    "externalIds": {
      "monitoring": "sample-102"
    },
    "source": {
      "type": "trend",
      "foundBy": "monitoring",
      "foundAt": "2026-12-11T14:00:00Z"
    },
    "signals": [
      {
        "kind": "competitor_post",
        "publisher": "Competitor B",
        "title": "Thinking of moving to Florida?",
        "url": "https://www.example.com/competitor-b/thinking-of-moving-to-florida",
        "date": "2026-12-11",
        "takeaway": "Covers the benefits of moving. Says little about leaving the old state."
      },
      {
        "kind": "competitor_post",
        "publisher": "Competitor D",
        "title": "Residency checklist for new Floridians",
        "url": "https://www.example.com/competitor-d/residency-checklist-for-new-floridians",
        "date": "2026-12-02",
        "takeaway": "A good checklist for arriving, and nothing on part-year returns."
      }
    ],
    "coverage": {
      "covered": [
        "Reasons people move",
        "Steps to set up a Florida home"
      ],
      "missed": [
        "How to document the date you moved",
        "What a former state may ask to see",
        "What happens if you keep a home in both states"
      ],
      "ourPages": [
        {
          "title": "Residency basics for new Florida residents",
          "url": "https://www.example.com/our-site/residency-basics-for-new-florida-residents",
          "publishedAt": "2024-01-18"
        }
      ]
    },
    "history": [
      {
        "at": "2026-12-11T14:00:00Z",
        "by": "Monitoring tool",
        "from": null,
        "to": "suggested"
      }
    ]
  },
  {
    "schemaVersion": 1,
    "id": "topic-103",
    "status": "suggested",
    "serviceLine": "tax",
    "title": "When a research credit claim needs better records",
    "whyNow": "Our page on the research credit still gets visits but has not been updated since 2023. It answers what the credit is and skips the records question that readers ask most.",
    "audience": "Finance leads at software and manufacturing companies",
    "searchPhrase": "research credit documentation",
    "createdAt": "2026-12-14T14:00:00Z",
    "updatedAt": "2026-12-14T14:00:00Z",
    "externalIds": {
      "siteCheck": "sample-103"
    },
    "source": {
      "type": "page_refresh",
      "foundBy": "site_check",
      "foundAt": "2026-12-14T14:00:00Z"
    },
    "signals": [
      {
        "kind": "site_finding",
        "title": "Research credit basics",
        "url": "https://www.example.com/our-site/research-credit-basics",
        "date": "2026-12-14",
        "takeaway": "Last updated in 2023. No section on records and no named author."
      }
    ],
    "coverage": {
      "covered": [
        "Which activities may qualify",
        "How the credit is calculated"
      ],
      "missed": [
        "Which records to keep during a project",
        "How to rebuild records after the fact",
        "When to skip a claim"
      ],
      "ourPages": [
        {
          "title": "Research credit basics",
          "url": "https://www.example.com/our-site/research-credit-basics",
          "publishedAt": "2023-03-07"
        }
      ]
    },
    "history": [
      {
        "at": "2026-12-14T14:00:00Z",
        "by": "Site check",
        "from": null,
        "to": "suggested"
      }
    ]
  },
  {
    "schemaVersion": 1,
    "id": "topic-104",
    "status": "suggested",
    "serviceLine": "tax",
    "title": "Tax questions to settle before you sell your company",
    "whyNow": "Two competitors published guides for sellers this month. Both start at the letter of intent, when many tax choices may already be made.",
    "audience": "Owners who may sell in the next one to three years",
    "searchPhrase": "tax planning before selling a business",
    "createdAt": "2026-12-17T14:00:00Z",
    "updatedAt": "2026-12-17T14:00:00Z",
    "externalIds": {
      "monitoring": "sample-104"
    },
    "source": {
      "type": "competitor_posts",
      "foundBy": "monitoring",
      "foundAt": "2026-12-17T14:00:00Z"
    },
    "signals": [
      {
        "kind": "competitor_post",
        "publisher": "Competitor A",
        "title": "Selling your business: the tax view",
        "url": "https://www.example.com/competitor-a/selling-your-business-the-tax-view",
        "date": "2026-12-17",
        "takeaway": "Strong on deal structure. Starts after a buyer is found."
      },
      {
        "kind": "competitor_post",
        "publisher": "Competitor E",
        "title": "A seller’s guide to closing",
        "url": "https://www.example.com/competitor-e/a-seller-s-guide-to-closing",
        "date": "2026-12-04",
        "takeaway": "Focuses on closing week."
      }
    ],
    "coverage": {
      "covered": [
        "Asset sale compared with stock sale",
        "What happens at closing"
      ],
      "missed": [
        "What to review a year or more before a sale",
        "How family ownership changes the plan",
        "Which advisors to bring in, and when"
      ],
      "ourPages": []
    },
    "history": [
      {
        "at": "2026-12-17T14:00:00Z",
        "by": "Monitoring tool",
        "from": null,
        "to": "suggested"
      }
    ]
  },
  {
    "schemaVersion": 1,
    "id": "topic-105",
    "status": "suggested",
    "serviceLine": "tax",
    "title": "How to plan estimated payments when income is uneven",
    "whyNow": "Our site has nothing on estimated payments for people whose income arrives in large, irregular amounts. Several of our other pages mention the topic without explaining it.",
    "audience": "Partners, consultants and seasonal business owners",
    "searchPhrase": "estimated tax payments uneven income",
    "createdAt": "2026-12-10T14:00:00Z",
    "updatedAt": "2026-12-10T14:00:00Z",
    "externalIds": {
      "siteCheck": "sample-105"
    },
    "source": {
      "type": "site_gap",
      "foundBy": "site_check",
      "foundAt": "2026-12-10T14:00:00Z"
    },
    "signals": [
      {
        "kind": "site_finding",
        "title": "Estimated payments have no page of their own",
        "url": "https://www.example.com/our-site/site-search",
        "date": "2026-12-10",
        "takeaway": "Four of our pages mention the topic and none explains it."
      }
    ],
    "coverage": {
      "covered": [
        "Who may need to make estimated payments",
        "Due dates"
      ],
      "missed": [
        "A worked example for a seasonal business",
        "How to adjust midyear"
      ],
      "ourPages": []
    },
    "history": [
      {
        "at": "2026-12-10T14:00:00Z",
        "by": "Site check",
        "from": null,
        "to": "suggested"
      }
    ]
  },
  {
    "schemaVersion": 1,
    "id": "topic-106",
    "status": "drafted",
    "serviceLine": "tax",
    "title": "What to do when an IRS notice arrives",
    "whyNow": "Competitors cover how to read a notice. Readers also ask what to do in the first week.",
    "audience": "Individuals and small business owners",
    "searchPhrase": "what to do with an irs notice",
    "createdAt": "2026-11-12T14:00:00Z",
    "updatedAt": "2026-12-16T18:30:00Z",
    "externalIds": {
      "monitoring": "sample-106",
      "builder": "sample-b106"
    },
    "source": {
      "type": "competitor_posts",
      "foundBy": "monitoring",
      "foundAt": "2026-11-12T14:00:00Z"
    },
    "signals": [
      {
        "kind": "competitor_post",
        "publisher": "Competitor C",
        "title": "How to read an IRS notice",
        "url": "https://www.example.com/competitor-c/how-to-read-an-irs-notice",
        "date": "2026-11-12",
        "takeaway": "Walks through the parts of a notice."
      }
    ],
    "coverage": {
      "covered": [
        "How to read the notice"
      ],
      "missed": [
        "What to do in the first week",
        "When to call an advisor"
      ],
      "ourPages": []
    },
    "history": [
      {
        "at": "2026-11-12T14:00:00Z",
        "by": "Monitoring tool",
        "from": null,
        "to": "suggested"
      },
      {
        "at": "2026-11-19T15:20:00Z",
        "by": "Sample SLM, Tax",
        "from": "suggested",
        "to": "approved"
      },
      {
        "at": "2026-12-01T16:00:00Z",
        "by": "Content builder",
        "from": "approved",
        "to": "briefed"
      },
      {
        "at": "2026-12-16T18:30:00Z",
        "by": "Content builder",
        "from": "briefed",
        "to": "drafted"
      }
    ],
    "review": {
      "decision": "approved",
      "reviewer": {
        "id": "slm-tax",
        "name": "Sample SLM, Tax"
      },
      "decidedAt": "2026-11-19T15:20:00Z",
      "angle": "Lead with the first three things to do. People who get a notice are worried and will not read a long introduction."
    },
    "brief": {
      "readyAt": "2026-12-01T16:00:00Z",
      "targetPhrase": "what to do with an irs notice",
      "angle": "Lead with the first three things to do. People who get a notice are worried and will not read a long introduction.",
      "questions": [
        "What does this notice mean?",
        "How long do I have to respond?",
        "Do I need an advisor?"
      ],
      "sources": [
        "The agency’s own page on notices"
      ],
      "internalLinks": [
        "Tax controversy services page"
      ],
      "mustCover": [
        "What to do in the first week",
        "When to call an advisor"
      ]
    },
    "draft": {
      "version": 1,
      "updatedAt": "2026-12-16T18:30:00Z",
      "url": "https://www.example.com/drafts/topic-106"
    }
  },
  {
    "schemaVersion": 1,
    "id": "topic-107",
    "status": "published",
    "serviceLine": "tax",
    "title": "What foreign buyers of US real estate should ask first",
    "whyNow": "Competitor articles are written for advisors. Buyers need the questions in plain words.",
    "audience": "International buyers and their attorneys",
    "searchPhrase": "foreign buyer us real estate tax",
    "createdAt": "2026-10-06T14:00:00Z",
    "updatedAt": "2026-11-10T14:00:00Z",
    "externalIds": {
      "monitoring": "sample-107",
      "builder": "sample-b107",
      "cms": "sample-p107"
    },
    "source": {
      "type": "competitor_posts",
      "foundBy": "monitoring",
      "foundAt": "2026-10-06T14:00:00Z"
    },
    "signals": [
      {
        "kind": "competitor_post",
        "publisher": "Competitor D",
        "title": "Cross-border real estate structures",
        "url": "https://www.example.com/competitor-d/cross-border-real-estate-structures",
        "date": "2026-10-06",
        "takeaway": "Technical, written for other advisors."
      }
    ],
    "coverage": {
      "covered": [
        "Ownership structures"
      ],
      "missed": [
        "Questions to ask before making an offer",
        "What changes when you sell or rent"
      ],
      "ourPages": []
    },
    "history": [
      {
        "at": "2026-10-06T14:00:00Z",
        "by": "Monitoring tool",
        "from": null,
        "to": "suggested"
      },
      {
        "at": "2026-10-13T14:10:00Z",
        "by": "Sample SLM, Tax",
        "from": "suggested",
        "to": "approved"
      },
      {
        "at": "2026-10-20T15:00:00Z",
        "by": "Content builder",
        "from": "approved",
        "to": "briefed"
      },
      {
        "at": "2026-10-29T17:00:00Z",
        "by": "Content builder",
        "from": "briefed",
        "to": "drafted"
      },
      {
        "at": "2026-10-30T14:00:00Z",
        "by": "Content builder",
        "from": "drafted",
        "to": "ready_for_sign_off"
      },
      {
        "at": "2026-11-05T19:45:00Z",
        "by": "Sample SLM, Tax",
        "from": "ready_for_sign_off",
        "to": "signed_off"
      },
      {
        "at": "2026-11-10T14:00:00Z",
        "by": "Marketing",
        "from": "signed_off",
        "to": "published"
      }
    ],
    "review": {
      "decision": "approved",
      "reviewer": {
        "id": "slm-tax",
        "name": "Sample SLM, Tax"
      },
      "decidedAt": "2026-10-13T14:10:00Z",
      "angle": "Write it as questions a buyer would ask at a first meeting."
    },
    "brief": {
      "readyAt": "2026-10-20T15:00:00Z",
      "targetPhrase": "foreign buyer us real estate tax",
      "angle": "Write it as questions a buyer would ask at a first meeting.",
      "questions": [
        "Can I buy in my own name?",
        "What happens when I sell?",
        "What if I rent it out?"
      ],
      "sources": [
        "The agency’s own guidance for foreign owners"
      ],
      "internalLinks": [
        "International tax services page"
      ],
      "mustCover": [
        "Questions to ask before making an offer",
        "What changes when you sell or rent"
      ]
    },
    "draft": {
      "version": 1,
      "updatedAt": "2026-10-29T17:00:00Z",
      "url": "https://www.example.com/drafts/topic-107",
      "checks": {
        "checkedAt": "2026-10-30T14:00:00Z",
        "scores": {
          "seo": 88,
          "aiReadiness": 84,
          "readability": 79,
          "sourcing": 91
        },
        "riskFlags": [
          {
            "text": "will save you tax",
            "reason": "Reads as a promise",
            "resolved": true
          }
        ]
      }
    },
    "signOff": {
      "decision": "approved",
      "reviewer": {
        "id": "slm-tax",
        "name": "Sample SLM, Tax"
      },
      "decidedAt": "2026-11-05T19:45:00Z",
      "riskReview": {
        "required": true,
        "clearedBy": "Sample risk reviewer",
        "clearedAt": "2026-11-04T16:00:00Z"
      },
      "note": "Good. The section on renting is what clients ask about."
    },
    "publication": {
      "url": "https://www.example.com/insights/what-foreign-buyers-of-us-real-estate-should-ask-first",
      "publishedAt": "2026-11-10T14:00:00Z",
      "schemaTypes": [
        "Article",
        "FAQPage"
      ],
      "sentToSiteCheckAt": "2026-11-10T14:00:00Z"
    }
  },
  {
    "schemaVersion": 1,
    "id": "topic-108",
    "status": "rejected",
    "serviceLine": "tax",
    "title": "Crypto tax tips for first-time investors",
    "whyNow": "Several firms posted beginner guides as interest picked up.",
    "audience": "First-time investors",
    "searchPhrase": "crypto tax tips",
    "createdAt": "2026-11-17T14:00:00Z",
    "updatedAt": "2026-11-23T16:30:00Z",
    "externalIds": {
      "monitoring": "sample-108"
    },
    "source": {
      "type": "trend",
      "foundBy": "monitoring",
      "foundAt": "2026-11-17T14:00:00Z"
    },
    "signals": [
      {
        "kind": "competitor_post",
        "publisher": "Competitor E",
        "title": "Crypto taxes for beginners",
        "url": "https://www.example.com/competitor-e/crypto-taxes-for-beginners",
        "date": "2026-11-17",
        "takeaway": "A short list of tips for individuals."
      }
    ],
    "coverage": {
      "covered": [
        "Basic definitions"
      ],
      "missed": [
        "How to track purchases across accounts"
      ],
      "ourPages": []
    },
    "history": [
      {
        "at": "2026-11-17T14:00:00Z",
        "by": "Monitoring tool",
        "from": null,
        "to": "suggested"
      },
      {
        "at": "2026-11-23T16:30:00Z",
        "by": "Sample SLM, Tax",
        "from": "suggested",
        "to": "rejected"
      }
    ],
    "review": {
      "decision": "rejected",
      "reviewer": {
        "id": "slm-tax",
        "name": "Sample SLM, Tax"
      },
      "decidedAt": "2026-11-23T16:30:00Z",
      "reason": "not_relevant",
      "note": "Our clients ask about funds and businesses that hold digital assets, not first-time investors."
    }
  },
  {
    "schemaVersion": 1,
    "id": "topic-109",
    "status": "suggested",
    "serviceLine": "assurance",
    "title": "Audit, review or compilation: how to choose",
    "whyNow": "This is one of the most common questions before a first engagement. Competitor pages define the three services and leave the choice to the reader.",
    "audience": "Owners whose lender or investor asked for financial statements",
    "searchPhrase": "audit vs review vs compilation",
    "createdAt": "2026-12-16T14:00:00Z",
    "updatedAt": "2026-12-16T14:00:00Z",
    "externalIds": {
      "monitoring": "sample-109"
    },
    "source": {
      "type": "competitor_posts",
      "foundBy": "monitoring",
      "foundAt": "2026-12-16T14:00:00Z"
    },
    "signals": [
      {
        "kind": "competitor_post",
        "publisher": "Competitor A",
        "title": "Audit, review and compilation defined",
        "url": "https://www.example.com/competitor-a/audit-review-and-compilation-defined",
        "date": "2026-12-16",
        "takeaway": "Clear definitions in a table."
      },
      {
        "kind": "competitor_post",
        "publisher": "Competitor B",
        "title": "Do you need an audit?",
        "url": "https://www.example.com/competitor-b/do-you-need-an-audit",
        "date": "2026-12-03",
        "takeaway": "Answers “it depends” and stops there."
      }
    ],
    "coverage": {
      "covered": [
        "Definitions of each service",
        "How the level of assurance differs"
      ],
      "missed": [
        "How to choose, based on who is asking",
        "What each one needs from your team",
        "When to move from one to the next"
      ],
      "ourPages": []
    },
    "history": [
      {
        "at": "2026-12-16T14:00:00Z",
        "by": "Monitoring tool",
        "from": null,
        "to": "suggested"
      }
    ]
  },
  {
    "schemaVersion": 1,
    "id": "topic-110",
    "status": "suggested",
    "serviceLine": "assurance",
    "title": "How to get ready for your first audit",
    "whyNow": "First-audit guides are appearing more often, mostly written for large companies. Growing private companies have a different starting point.",
    "audience": "Controllers at growing private companies",
    "searchPhrase": "first financial statement audit checklist",
    "createdAt": "2026-12-12T14:00:00Z",
    "updatedAt": "2026-12-12T14:00:00Z",
    "externalIds": {
      "monitoring": "sample-110"
    },
    "source": {
      "type": "trend",
      "foundBy": "monitoring",
      "foundAt": "2026-12-12T14:00:00Z"
    },
    "signals": [
      {
        "kind": "competitor_post",
        "publisher": "Competitor C",
        "title": "Your first audit: a timeline",
        "url": "https://www.example.com/competitor-c/your-first-audit-a-timeline",
        "date": "2026-12-12",
        "takeaway": "A timeline that assumes a full accounting team."
      },
      {
        "kind": "competitor_post",
        "publisher": "Competitor E",
        "title": "Audit readiness in ten steps",
        "url": "https://www.example.com/competitor-e/audit-readiness-in-ten-steps",
        "date": "2026-11-30",
        "takeaway": "Ten steps, none with an owner or a time estimate."
      }
    ],
    "coverage": {
      "covered": [
        "A general timeline",
        "A list of documents"
      ],
      "missed": [
        "What a team of two or three can do",
        "What to fix before the auditors arrive",
        "How to handle opening balances"
      ],
      "ourPages": []
    },
    "history": [
      {
        "at": "2026-12-12T14:00:00Z",
        "by": "Monitoring tool",
        "from": null,
        "to": "suggested"
      }
    ]
  },
  {
    "schemaVersion": 1,
    "id": "topic-111",
    "status": "suggested",
    "serviceLine": "assurance",
    "title": "What lenders look for in your financial statements",
    "whyNow": "Our page on lender requirements is from 2022. It ranks for a few searches but does not answer what lenders do with the statements.",
    "audience": "CFOs and owners renewing a credit line",
    "searchPhrase": "what lenders look for in financial statements",
    "createdAt": "2026-12-08T14:00:00Z",
    "updatedAt": "2026-12-08T14:00:00Z",
    "externalIds": {
      "siteCheck": "sample-111"
    },
    "source": {
      "type": "page_refresh",
      "foundBy": "site_check",
      "foundAt": "2026-12-08T14:00:00Z"
    },
    "signals": [
      {
        "kind": "site_finding",
        "title": "Lender requirements",
        "url": "https://www.example.com/our-site/lender-requirements",
        "date": "2026-12-08",
        "takeaway": "Last updated in 2022. Two broken links and no examples."
      }
    ],
    "coverage": {
      "covered": [
        "Which statements a lender may request"
      ],
      "missed": [
        "How covenants use the numbers",
        "Notes that raise questions",
        "How to explain a weak quarter"
      ],
      "ourPages": [
        {
          "title": "Lender requirements",
          "url": "https://www.example.com/our-site/lender-requirements",
          "publishedAt": "2022-08-23"
        }
      ]
    },
    "history": [
      {
        "at": "2026-12-08T14:00:00Z",
        "by": "Site check",
        "from": null,
        "to": "suggested"
      }
    ]
  },
  {
    "schemaVersion": 1,
    "id": "topic-112",
    "status": "briefed",
    "serviceLine": "assurance",
    "title": "What auditors check at an inventory count",
    "whyNow": "We have no page on inventory counts, and clients ask about them every year-end.",
    "audience": "Warehouse and finance managers",
    "searchPhrase": "inventory count audit procedures",
    "createdAt": "2026-11-20T14:00:00Z",
    "updatedAt": "2026-12-11T15:30:00Z",
    "externalIds": {
      "siteCheck": "sample-112",
      "builder": "sample-b112"
    },
    "source": {
      "type": "site_gap",
      "foundBy": "site_check",
      "foundAt": "2026-11-20T14:00:00Z"
    },
    "signals": [
      {
        "kind": "site_finding",
        "title": "Inventory counts have no page",
        "url": "https://www.example.com/our-site/site-search",
        "date": "2026-11-20",
        "takeaway": "Not covered anywhere on our site."
      }
    ],
    "coverage": {
      "covered": [
        "Why counts matter"
      ],
      "missed": [
        "What the auditor does on the day",
        "How to prepare the floor"
      ],
      "ourPages": []
    },
    "history": [
      {
        "at": "2026-11-20T14:00:00Z",
        "by": "Site check",
        "from": null,
        "to": "suggested"
      },
      {
        "at": "2026-11-24T15:00:00Z",
        "by": "Sample SLM, Assurance",
        "from": "suggested",
        "to": "approved"
      },
      {
        "at": "2026-12-11T15:30:00Z",
        "by": "Content builder",
        "from": "approved",
        "to": "briefed"
      }
    ],
    "review": {
      "decision": "approved",
      "reviewer": {
        "id": "slm-assurance",
        "name": "Sample SLM, Assurance"
      },
      "decidedAt": "2026-11-24T15:00:00Z",
      "angle": "Include a one-page plan for the day of the count."
    },
    "brief": {
      "readyAt": "2026-12-11T15:30:00Z",
      "targetPhrase": "inventory count audit procedures",
      "angle": "Include a one-page plan for the day of the count.",
      "questions": [
        "Do we have to stop shipping?",
        "What does the auditor do on the day?"
      ],
      "sources": [
        "Professional standards on inventory observation"
      ],
      "internalLinks": [
        "Audit services page"
      ],
      "mustCover": [
        "What the auditor does on the day",
        "How to prepare the floor"
      ]
    }
  },
  {
    "schemaVersion": 1,
    "id": "topic-113",
    "status": "suggested",
    "serviceLine": "risk-advisory",
    "title": "What to ask vendors about their AI tools",
    "whyNow": "Three competitors wrote about AI risk this month, all at the policy level. None gives a reader questions to send to a vendor.",
    "audience": "Compliance and technology leads at mid-size companies",
    "searchPhrase": "ai vendor risk questionnaire",
    "createdAt": "2026-12-18T14:00:00Z",
    "updatedAt": "2026-12-18T14:00:00Z",
    "externalIds": {
      "monitoring": "sample-113"
    },
    "source": {
      "type": "competitor_posts",
      "foundBy": "monitoring",
      "foundAt": "2026-12-18T14:00:00Z"
    },
    "signals": [
      {
        "kind": "competitor_post",
        "publisher": "Competitor B",
        "title": "AI governance for the mid-market",
        "url": "https://www.example.com/competitor-b/ai-governance-for-the-mid-market",
        "date": "2026-12-18",
        "takeaway": "Policy advice with no examples."
      },
      {
        "kind": "competitor_post",
        "publisher": "Competitor D",
        "title": "Managing AI risk",
        "url": "https://www.example.com/competitor-d/managing-ai-risk",
        "date": "2026-12-13",
        "takeaway": "Lists risks without saying who should act."
      },
      {
        "kind": "competitor_post",
        "publisher": "Competitor A",
        "title": "Why you need an AI policy",
        "url": "https://www.example.com/competitor-a/why-you-need-an-ai-policy",
        "date": "2026-12-01",
        "takeaway": "A case for a policy, with no template."
      }
    ],
    "coverage": {
      "covered": [
        "Why a policy matters",
        "Broad categories of AI risk"
      ],
      "missed": [
        "Questions to send a vendor",
        "How to read the answers",
        "When to say no"
      ],
      "ourPages": []
    },
    "history": [
      {
        "at": "2026-12-18T14:00:00Z",
        "by": "Monitoring tool",
        "from": null,
        "to": "suggested"
      }
    ]
  },
  {
    "schemaVersion": 1,
    "id": "topic-114",
    "status": "suggested",
    "serviceLine": "risk-advisory",
    "title": "How to test your incident plan before you need it",
    "whyNow": "Our cybersecurity pages describe incident response services. None shows a reader how to run a practice session.",
    "audience": "Operations and technology leaders",
    "searchPhrase": "incident response tabletop exercise",
    "createdAt": "2026-12-07T14:00:00Z",
    "updatedAt": "2026-12-07T14:00:00Z",
    "externalIds": {
      "siteCheck": "sample-114"
    },
    "source": {
      "type": "site_gap",
      "foundBy": "site_check",
      "foundAt": "2026-12-07T14:00:00Z"
    },
    "signals": [
      {
        "kind": "site_finding",
        "title": "No page explains practice sessions",
        "url": "https://www.example.com/our-site/site-search",
        "date": "2026-12-07",
        "takeaway": "Mentioned on two service pages and explained on neither."
      }
    ],
    "coverage": {
      "covered": [
        "What an incident plan includes"
      ],
      "missed": [
        "A sample two-hour agenda",
        "Who needs to be in the room",
        "What to change afterward"
      ],
      "ourPages": []
    },
    "history": [
      {
        "at": "2026-12-07T14:00:00Z",
        "by": "Site check",
        "from": null,
        "to": "suggested"
      }
    ]
  },
  {
    "schemaVersion": 1,
    "id": "topic-115",
    "status": "ready_for_sign_off",
    "serviceLine": "risk-advisory",
    "title": "What happens in a SOC 2 readiness review",
    "whyNow": "Competitors explain the report itself. Buyers want to know what the preparation involves.",
    "audience": "Founders and security leads at software companies",
    "searchPhrase": "soc 2 readiness assessment",
    "createdAt": "2026-11-05T14:00:00Z",
    "updatedAt": "2026-12-11T14:00:00Z",
    "externalIds": {
      "monitoring": "sample-115",
      "builder": "sample-b115"
    },
    "source": {
      "type": "competitor_posts",
      "foundBy": "monitoring",
      "foundAt": "2026-11-05T14:00:00Z"
    },
    "signals": [
      {
        "kind": "competitor_post",
        "publisher": "Competitor C",
        "title": "SOC 2 explained",
        "url": "https://www.example.com/competitor-c/soc-2-explained",
        "date": "2026-11-05",
        "takeaway": "Defines the report and its types."
      }
    ],
    "coverage": {
      "covered": [
        "What the report is"
      ],
      "missed": [
        "What happens week by week",
        "What the team needs to provide"
      ],
      "ourPages": []
    },
    "history": [
      {
        "at": "2026-11-05T14:00:00Z",
        "by": "Monitoring tool",
        "from": null,
        "to": "suggested"
      },
      {
        "at": "2026-11-10T16:00:00Z",
        "by": "Sample SLM, Risk Advisory",
        "from": "suggested",
        "to": "approved"
      },
      {
        "at": "2026-11-18T15:00:00Z",
        "by": "Content builder",
        "from": "approved",
        "to": "briefed"
      },
      {
        "at": "2026-12-10T17:00:00Z",
        "by": "Content builder",
        "from": "briefed",
        "to": "drafted"
      },
      {
        "at": "2026-12-11T14:00:00Z",
        "by": "Content builder",
        "from": "drafted",
        "to": "ready_for_sign_off"
      }
    ],
    "review": {
      "decision": "approved",
      "reviewer": {
        "id": "slm-risk-advisory",
        "name": "Sample SLM, Risk Advisory"
      },
      "decidedAt": "2026-11-10T16:00:00Z"
    },
    "brief": {
      "readyAt": "2026-11-18T15:00:00Z",
      "targetPhrase": "soc 2 readiness assessment",
      "questions": [
        "How long does it take?",
        "What do we need to have ready?"
      ],
      "sources": [
        "The published trust services criteria"
      ],
      "internalLinks": [
        "Cybersecurity services page"
      ],
      "mustCover": [
        "What happens week by week",
        "What the team needs to provide"
      ]
    },
    "draft": {
      "version": 1,
      "updatedAt": "2026-12-10T17:00:00Z",
      "url": "https://www.example.com/drafts/topic-115",
      "checks": {
        "checkedAt": "2026-12-11T14:00:00Z",
        "scores": {
          "seo": 82,
          "aiReadiness": 86,
          "readability": 74,
          "sourcing": 80
        },
        "riskFlags": [
          {
            "text": "guarantees a clean report",
            "reason": "Reads as a promise",
            "resolved": false
          }
        ]
      }
    }
  },
  {
    "schemaVersion": 1,
    "id": "topic-116",
    "status": "signed_off",
    "serviceLine": "business-consulting",
    "title": "When to outsource your accounting department",
    "whyNow": "Competitor pages sell the service. Owners want to know the signs that it is time.",
    "audience": "Owners of growing private companies",
    "searchPhrase": "when to outsource accounting",
    "createdAt": "2026-10-21T14:00:00Z",
    "updatedAt": "2026-12-17T20:00:00Z",
    "externalIds": {
      "monitoring": "sample-116",
      "builder": "sample-b116"
    },
    "source": {
      "type": "competitor_posts",
      "foundBy": "monitoring",
      "foundAt": "2026-10-21T14:00:00Z"
    },
    "signals": [
      {
        "kind": "competitor_post",
        "publisher": "Competitor E",
        "title": "Benefits of outsourced accounting",
        "url": "https://www.example.com/competitor-e/benefits-of-outsourced-accounting",
        "date": "2026-10-21",
        "takeaway": "A list of benefits."
      }
    ],
    "coverage": {
      "covered": [
        "Benefits"
      ],
      "missed": [
        "Signs it is time",
        "What to keep in-house"
      ],
      "ourPages": []
    },
    "history": [
      {
        "at": "2026-10-21T14:00:00Z",
        "by": "Monitoring tool",
        "from": null,
        "to": "suggested"
      },
      {
        "at": "2026-10-27T15:00:00Z",
        "by": "Sample SLM, Business Consulting",
        "from": "suggested",
        "to": "approved"
      },
      {
        "at": "2026-11-04T15:00:00Z",
        "by": "Content builder",
        "from": "approved",
        "to": "briefed"
      },
      {
        "at": "2026-11-18T17:00:00Z",
        "by": "Content builder",
        "from": "briefed",
        "to": "drafted"
      },
      {
        "at": "2026-11-19T14:00:00Z",
        "by": "Content builder",
        "from": "drafted",
        "to": "ready_for_sign_off"
      },
      {
        "at": "2026-12-17T20:00:00Z",
        "by": "Sample SLM, Business Consulting",
        "from": "ready_for_sign_off",
        "to": "signed_off"
      }
    ],
    "review": {
      "decision": "approved",
      "reviewer": {
        "id": "slm-business-consulting",
        "name": "Sample SLM, Business Consulting"
      },
      "decidedAt": "2026-10-27T15:00:00Z",
      "angle": "Be honest about when it is the wrong choice."
    },
    "brief": {
      "readyAt": "2026-11-04T15:00:00Z",
      "targetPhrase": "when to outsource accounting",
      "angle": "Be honest about when it is the wrong choice.",
      "questions": [
        "How do I know it is time?",
        "What stays in-house?"
      ],
      "sources": [
        "Our own service scope"
      ],
      "internalLinks": [
        "Outsourced accounting services page"
      ],
      "mustCover": [
        "Signs it is time",
        "What to keep in-house"
      ]
    },
    "draft": {
      "version": 1,
      "updatedAt": "2026-11-18T17:00:00Z",
      "url": "https://www.example.com/drafts/topic-116",
      "checks": {
        "checkedAt": "2026-11-19T14:00:00Z",
        "scores": {
          "seo": 85,
          "aiReadiness": 81,
          "readability": 83,
          "sourcing": 76
        },
        "riskFlags": []
      }
    },
    "signOff": {
      "decision": "approved",
      "reviewer": {
        "id": "slm-business-consulting",
        "name": "Sample SLM, Business Consulting"
      },
      "decidedAt": "2026-12-17T20:00:00Z",
      "riskReview": {
        "required": false
      }
    }
  },
  {
    "schemaVersion": 1,
    "id": "topic-117",
    "status": "rejected",
    "serviceLine": "business-consulting",
    "title": "How to set a return-to-office policy",
    "whyNow": "Workplace policy posts are common again.",
    "audience": "HR leaders",
    "searchPhrase": "return to office policy",
    "createdAt": "2026-11-09T14:00:00Z",
    "updatedAt": "2026-11-16T15:00:00Z",
    "externalIds": {
      "monitoring": "sample-117"
    },
    "source": {
      "type": "trend",
      "foundBy": "monitoring",
      "foundAt": "2026-11-09T14:00:00Z"
    },
    "signals": [
      {
        "kind": "competitor_post",
        "publisher": "Competitor B",
        "title": "Return to office, three ways",
        "url": "https://www.example.com/competitor-b/return-to-office-three-ways",
        "date": "2026-11-09",
        "takeaway": "Compares three policies."
      }
    ],
    "coverage": {
      "covered": [
        "Policy types"
      ],
      "missed": [
        "How to measure results"
      ],
      "ourPages": []
    },
    "history": [
      {
        "at": "2026-11-09T14:00:00Z",
        "by": "Monitoring tool",
        "from": null,
        "to": "suggested"
      },
      {
        "at": "2026-11-16T15:00:00Z",
        "by": "Sample SLM, Business Consulting",
        "from": "suggested",
        "to": "rejected"
      }
    ],
    "review": {
      "decision": "rejected",
      "reviewer": {
        "id": "slm-business-consulting",
        "name": "Sample SLM, Business Consulting"
      },
      "decidedAt": "2026-11-16T15:00:00Z",
      "reason": "already_covered"
    }
  }
];

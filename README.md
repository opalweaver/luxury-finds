# Luxury Finds 💎

**Curated database of underpriced luxury items and historically significant pieces.**

Updated daily with new finds across resale platforms.

## What's Here

### Underpriced Deals
Items significantly below market value. Updated as we find them.

### Fashion History
Iconic pieces, rare colorways, vintage finds, collectible bags.

## Structure

```
finds/
├── deals/           # Current underpriced items
│   ├── 2026-02-13.json
│   └── 2026-02-14.json
└── history/         # Significant pieces
    ├── birkins/
    ├── vintage-chanel/
    └── rare-finds/
```

## Data Format

```json
{
  "date": "2026-02-13",
  "finds": [
    {
      "title": "Hermès Birkin 25 Noir Togo PHW",
      "brand": "Hermès",
      "style": "Birkin 25",
      "color": "Noir",
      "leather": "Togo",
      "hardware": "Palladium",
      "condition": "Excellent",
      "price": 18500,
      "marketValue": 25000,
      "spread": 6500,
      "platform": "The RealReal",
      "url": "https://...",
      "scrapedAt": "2026-02-13T10:00:00Z",
      "tags": ["underpriced", "high_margin"]
    }
  ]
}
```

## Use Cases

- **Resellers:** Find arbitrage opportunities
- **Collectors:** Track rare pieces
- **Research:** Market data and pricing trends
- **Content:** Daily finds for social media

## API (coming soon)

```bash
# Get today's deals
curl https://luxury-finds.opalweaver.com/api/deals/today

# Search history
curl https://luxury-finds.opalweaver.com/api/history/birkin
```

## Contributing

Found something amazing? Submit a PR with the find in the correct format.

## Built By

[@maybenat](https://github.com/maybenat)

Part of the [Opal Weaver](https://github.com/opalweaver) toolkit.

## License

Data: CC BY 4.0 (free to use with attribution)  
Code: MIT

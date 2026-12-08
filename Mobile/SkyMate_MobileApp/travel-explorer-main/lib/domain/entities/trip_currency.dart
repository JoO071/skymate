enum TripCurrency {
  egp('EGP', 'EGP', 'Egyptian pound'),
  usd('USD', r'$', 'US dollar');

  const TripCurrency(this.code, this.symbol, this.label);

  final String code;
  final String symbol;
  final String label;

  static TripCurrency fromCode(String? code) {
    for (final currency in values) {
      if (currency.code == code) return currency;
    }
    return egp;
  }
}

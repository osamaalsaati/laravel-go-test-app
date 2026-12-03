package factories

import (
	"go.laravel.com/factory"

	"app/models"
)

var Product = factory.New(func(fake *factory.Faker) models.Product {
	return models.Product{
		Name:        fake.Name(),
		Description: "A sample product",
		Price:       100,
		Quantity:    5,
	}
})

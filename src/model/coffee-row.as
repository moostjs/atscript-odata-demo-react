// Coffees as the screens read them: every field of the service's Coffee, plus Sold, which the service doesn't have:
// the kg of the coffee in the orders that weren't cancelled. The client factory fills it after each read
// (odata.computeHost in src/odata.ts). Writes go to Coffees.
// Coffee comes from roastery.ui.as, which exports it with the app's hints, so they apply before CoffeeRow is used.
// https://db.atscript.dev/views/host-computed
import { Coffee } from './roastery.ui'

@db.view 'CoffeeRows'
@db.view.for Coffee
@db.view.writable
@db.space 'roastery'
export interface CoffeeRow extends Coffee {
    @meta.label 'Sold'
    @db.unit 'kg'
    @ui.table.width '11ch'
    @db.compute.host 'ID'
    soldKg?: number.int
}

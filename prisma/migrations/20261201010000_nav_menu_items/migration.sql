-- CreateTable
CREATE TABLE "nav_menu_items" (
    "id" TEXT NOT NULL,
    "group_id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "target" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "enabled" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "nav_menu_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "nav_menu_items_group_id_sort_order_idx" ON "nav_menu_items"("group_id", "sort_order");
